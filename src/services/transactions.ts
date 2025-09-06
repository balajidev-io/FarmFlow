'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, orderBy, query, Timestamp } from 'firebase/firestore';
import type { Transaction, FirestoreTransaction } from '@/lib/types';

// Helper function to convert Firestore Timestamps to JS Dates in nested objects
function convertFirestoreData(doc: any): Transaction {
    const data = doc.data();
    const id = doc.id;

    // Convert any Timestamp fields to Date objects
    for (const key in data) {
        if (data[key] instanceof Timestamp) {
            data[key] = data[key].toDate();
        }
    }
    return { id, ...data } as Transaction;
}

export async function getTransactions(): Promise<Transaction[]> {
  try {
    const transactionsCol = collection(db, 'transactions');
    const q = query(transactionsCol, orderBy('date', 'desc'));
    const transactionSnapshot = await getDocs(q);
    const transactionsList = transactionSnapshot.docs.map(doc => convertFirestoreData(doc));
    return transactionsList;
  } catch (error) {
    console.error("Error fetching transactions: ", error);
    return [];
  }
}

export async function addTransaction(transaction: FirestoreTransaction) {
    try {
        const transactionsCol = collection(db, 'transactions');
        await addDoc(transactionsCol, transaction);
    } catch (error) {
        console.error("Error adding transaction: ", error);
        throw new Error("Could not add transaction.");
    }
}