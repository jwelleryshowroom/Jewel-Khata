import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy, serverTimestamp, runTransaction, where } from 'firebase/firestore';
import { useToast } from './ToastContext';

const InventoryContext = createContext();

export const useInventory = () => useContext(InventoryContext);

export const InventoryProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { showToast } = useToast();

    const [logs, setLogs] = useState([]);

    // Subscribe to Products
    useEffect(() => {
        const q = query(collection(db, 'products'), orderBy('name'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const productsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setProducts(productsData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching products:", error);
            showToast("Failed to load inventory.", "error");
            setLoading(false);
        });

        return () => unsubscribe();
    }, [showToast]);

    // Subscribe to Logs
    useEffect(() => {
        const q = query(collection(db, 'logs'), orderBy('timestamp', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const logsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setLogs(logsData);
        }, (error) => {
            console.error("Error fetching logs:", error);
        });

        return () => unsubscribe();
    }, []);

    // Add New Product
    const addProduct = async (productData) => {
        try {
            await addDoc(collection(db, 'products'), {
                ...productData,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
            showToast(`Added ${productData.name} to Inventory`, "success");
            return true;
        } catch (error) {
            console.error("Error adding product:", error);
            showToast("Failed to add product.", "error");
            return false;
        }
    };

    // Update Stock (Add or Sell) using Transaction
    const updateStock = async (productId, currentQty, amount, type) => {
        // type: 'add' or 'sell'
        // amount: number (always positive coming in)

        const newQty = type === 'add' ? currentQty + amount : currentQty - amount;

        if (newQty < 0) {
            showToast("Cannot sell more than current stock!", "error");
            return false;
        }

        try {
            await runTransaction(db, async (transaction) => {
                const productRef = doc(db, 'products', productId);
                const logRef = doc(collection(db, 'logs'));

                // Read product for snapshot (Name/Category persistence)
                const productDoc = await transaction.get(productRef);
                if (!productDoc.exists()) {
                    throw new Error("Product does not exist!");
                }
                const productData = productDoc.data();

                // Update Product
                transaction.update(productRef, {
                    quantity: newQty,
                    updatedAt: serverTimestamp()
                });

                // Create Log Entry with Data Snapshot
                transaction.set(logRef, {
                    productId,
                    type, // 'add' or 'sell'
                    quantityChange: amount,
                    timestamp: serverTimestamp(),
                    date: new Date().toISOString(),
                    // Snapshot critical info so logs survive product deletion
                    productName: productData.name,
                    category: productData.category
                });
            });

            showToast(`Stock updated: ${type === 'add' ? '+' : '-'}${amount}`, "success");
            return true;
        } catch (error) {
            console.error("Error updating stock:", error);
            showToast("Failed to update stock.", "error");
            return false;
        }
    };

    const deleteProduct = async (id) => {
        try {
            // Delete the product document
            await deleteDoc(doc(db, 'products', id));
            showToast("Product deleted.", "info");
            return true;
        } catch (error) {
            console.error("Error deleting product:", error);
            showToast("Failed to delete product.", "error");
            return false;
        }
    };

    // Range Delete
    const deleteLogsByRange = async (startDate, endDate) => {
        try {
            const q = query(
                collection(db, 'logs'),
                where('date', '>=', startDate),
                where('date', '<=', endDate)
            );

            // Re-use delete logic
            const snapshot = await new Promise((resolve, reject) => {
                const unsubscribe = onSnapshot(q, (snap) => {
                    unsubscribe();
                    resolve(snap);
                }, reject);
            });

            const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
            await Promise.all(deletePromises);

            showToast(`Deleted ${snapshot.docs.length} logs.`, "success");
            return true;
        } catch (error) {
            console.error("Error deleting range:", error);
            showToast("Failed to delete logs.", "error");
            return false;
        }
    };

    // Bulk Delete Helpers
    const deleteCollection = async (collectionName) => {
        try {
            const q = query(collection(db, collectionName));
            // Note: For large collections, this should be batched.
            const snapshot = await new Promise((resolve, reject) => {
                const unsubscribe = onSnapshot(q, (snap) => {
                    unsubscribe();
                    resolve(snap);
                }, reject);
            });

            const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
            await Promise.all(deletePromises);
            return true;
        } catch (error) {
            console.error(`Error clearing ${collectionName}:`, error);
            return false;
        }
    };

    const clearLogs = async () => {
        const success = await deleteCollection('logs');
        if (success) showToast("All logs cleared.", "success");
        else showToast("Failed to clear logs.", "error");
        return success;
    };

    const clearProducts = async () => {
        const success = await deleteCollection('products');
        if (success) showToast("All products removed.", "success");
        else showToast("Failed to remove products.", "error");
        return success;
    };

    const resetDatabase = async () => {
        try {
            await Promise.all([deleteCollection('logs'), deleteCollection('products')]);
            showToast("System reset complete.", "success");
            return true;
        } catch (error) {
            showToast("System reset failed.", "error");
            return false;
        }
    };



    return (
        <InventoryContext.Provider value={{
            products,
            logs,
            loading,
            addProduct,
            updateStock,
            deleteProduct,
            deleteLogsByRange,
            clearLogs,
            clearProducts,
            resetDatabase
        }}>
            {children}
        </InventoryContext.Provider>
    );
};
