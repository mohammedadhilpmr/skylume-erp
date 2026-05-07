'use client';
import { db } from './firebase';
import {
  collection, onSnapshot, addDoc, updateDoc, deleteDoc,
  doc, serverTimestamp, query, orderBy, Timestamp
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Project, Income, Expense, CompanyExpense, Partner } from './types';

function useCollection<T>(col: string, orderField = 'createdAt') {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, col));
    const unsub = onSnapshot(q, (snap) => {
      setData(snap.docs.map(d => ({ id: d.id, ...d.data() } as T)));
      setLoading(false);
    });
    return unsub;
  }, [col]);

  return { data, loading };
}

export function useProjects() {
  return useCollection<Project>('projects');
}
export function useIncome() {
  return useCollection<Income>('income');
}
export function useExpenses() {
  return useCollection<Expense>('expenses');
}
export function useCompanyExpenses() {
  return useCollection<CompanyExpense>('companyExpenses');
}
export function usePartners() {
  return useCollection<Partner>('partners');
}

// CRUD helpers
export async function addProject(data: Omit<Project, 'id'>) {
  return addDoc(collection(db, 'projects'), { ...data, createdAt: new Date().toISOString() });
}
export async function updateProject(id: string, data: Partial<Project>) {
  return updateDoc(doc(db, 'projects', id), data);
}
export async function deleteProject(id: string) {
  return deleteDoc(doc(db, 'projects', id));
}

export async function addIncome(data: Omit<Income, 'id'>) {
  return addDoc(collection(db, 'income'), { ...data, createdAt: new Date().toISOString() });
}
export async function updateIncome(id: string, data: Partial<Income>) {
  return updateDoc(doc(db, 'income', id), data);
}
export async function deleteIncome(id: string) {
  return deleteDoc(doc(db, 'income', id));
}

export async function addExpense(data: Omit<Expense, 'id'>) {
  return addDoc(collection(db, 'expenses'), { ...data, createdAt: new Date().toISOString() });
}
export async function updateExpense(id: string, data: Partial<Expense>) {
  return updateDoc(doc(db, 'expenses', id), data);
}
export async function deleteExpense(id: string) {
  return deleteDoc(doc(db, 'expenses', id));
}

export async function addCompanyExpense(data: Omit<CompanyExpense, 'id'>) {
  return addDoc(collection(db, 'companyExpenses'), { ...data, createdAt: new Date().toISOString() });
}
export async function updateCompanyExpense(id: string, data: Partial<CompanyExpense>) {
  return updateDoc(doc(db, 'companyExpenses', id), data);
}
export async function deleteCompanyExpense(id: string) {
  return deleteDoc(doc(db, 'companyExpenses', id));
}

export async function addPartner(data: Omit<Partner, 'id'>) {
  return addDoc(collection(db, 'partners'), { ...data, createdAt: new Date().toISOString() });
}
export async function updatePartner(id: string, data: Partial<Partner>) {
  return updateDoc(doc(db, 'partners', id), data);
}
export async function deletePartner(id: string) {
  return deleteDoc(doc(db, 'partners', id));
}
