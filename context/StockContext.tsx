"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import {
  Product,
  Category,
  StockMovement,
  DashboardStats,
  Invoice,
  InvoiceItem,
  Client,
  CartItem,
} from "@/types";
import {
  initialProducts,
  initialCategories,
  initialMovements,
  initialInvoices,
  initialClients,
} from "@/data/staticData";

interface StockContextType {
  products: Product[];
  categories: Category[];
  movements: StockMovement[];
  invoices: Invoice[];
  clients: Client[];
  addProduct: (
    product: Omit<Product, "id" | "createdAt" | "updatedAt">,
  ) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addCategory: (category: Omit<Category, "id">) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  addMovement: (movement: Omit<StockMovement, "id">) => void;
  addClient: (client: Omit<Client, "id">) => void;
  createInvoice: (
    client: Client,
    items: CartItem[],
    discount: number,
    discountType: "percent" | "fixed",
    paymentMethod: "cash" | "card" | "transfer" | "check",
    notes: string,
    tvaRate: number,
  ) => Invoice;
  updateInvoiceStatus: (
    id: string,
    status: "paid" | "pending" | "cancelled",
  ) => void;
  getInvoiceById: (id: string) => Invoice | undefined;
  getProductById: (id: string) => Product | undefined;
  getCategoryById: (id: string) => Category | undefined;
  getStats: () => DashboardStats;
  getLowStockProducts: () => Product[];
  getOutOfStockProducts: () => Product[];
  getNextInvoiceNumber: () => string;
}

const StockContext = createContext<StockContextType | undefined>(undefined);

export function StockProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [movements, setMovements] = useState<StockMovement[]>(initialMovements);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [invoiceCounter, setInvoiceCounter] = useState(4);

  const generateId = (prefix: string) =>
    `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const today = () => new Date().toISOString().split("T")[0];

  const getNextInvoiceNumber = useCallback(() => {
    return `FAC-2024-${String(invoiceCounter).padStart(4, "0")}`;
  }, [invoiceCounter]);

  // ---------- Products ----------
  const addProduct = useCallback(
    (product: Omit<Product, "id" | "createdAt" | "updatedAt">) => {
      const newProduct: Product = {
        ...product,
        id: generateId("prod"),
        createdAt: today(),
        updatedAt: today(),
      };
      setProducts((prev) => [...prev, newProduct]);
    },
    [],
  );

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, ...updates, updatedAt: today() } : p,
      ),
    );
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // ---------- Categories ----------
  const addCategory = useCallback((category: Omit<Category, "id">) => {
    const newCategory: Category = { ...category, id: generateId("cat") };
    setCategories((prev) => [...prev, newCategory]);
  }, []);

  const updateCategory = useCallback(
    (id: string, updates: Partial<Category>) => {
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updates } : c)),
      );
    },
    [],
  );

  const deleteCategory = useCallback((id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  // ---------- Movements ----------
  const addMovement = useCallback((movement: Omit<StockMovement, "id">) => {
    const newMovement: StockMovement = {
      ...movement,
      id: generateId("mov"),
    };
    setMovements((prev) => [newMovement, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === movement.productId) {
          const newQty =
            movement.type === "entry"
              ? p.quantity + movement.quantity
              : Math.max(0, p.quantity - movement.quantity);
          return { ...p, quantity: newQty, updatedAt: today() };
        }
        return p;
      }),
    );
  }, []);

  // ---------- Clients ----------
  const addClient = useCallback((client: Omit<Client, "id">) => {
    const newClient: Client = { ...client, id: generateId("cli") };
    setClients((prev) => [...prev, newClient]);
  }, []);

  // ---------- Invoices ----------
  const createInvoice = useCallback(
    (
      client: Client,
      cartItems: CartItem[],
      discount: number,
      discountType: "percent" | "fixed",
      paymentMethod: "cash" | "card" | "transfer" | "check",
      notes: string,
      tvaRate: number,
    ): Invoice => {
      const invoiceItems: InvoiceItem[] = cartItems.map((ci) => ({
        productId: ci.product.id,
        productName: ci.product.name,
        productImage: ci.product.image,
        sku: ci.product.sku,
        unitPrice: ci.product.price,
        quantity: ci.quantity,
        total: ci.product.price * ci.quantity,
        tvaRate,
      }));

      const subtotal = invoiceItems.reduce((sum, item) => sum + item.total, 0);

      let discountAmount = 0;
      if (discountType === "percent") {
        discountAmount = subtotal * (discount / 100);
      } else {
        discountAmount = discount;
      }

      const afterDiscount = subtotal - discountAmount;
      const tvaAmount = afterDiscount * (tvaRate / 100);
      const total = afterDiscount + tvaAmount;

      const invNumber = getNextInvoiceNumber();
      setInvoiceCounter((c) => c + 1);

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 30);

      const newInvoice: Invoice = {
        id: generateId("inv"),
        invoiceNumber: invNumber,
        client,
        items: invoiceItems,
        subtotal,
        tvaAmount,
        discount,
        discountType,
        total,
        status:
          paymentMethod === "cash" || paymentMethod === "card"
            ? "paid"
            : "pending",
        paymentMethod,
        date: today(),
        dueDate: dueDate.toISOString().split("T")[0],
        notes,
        createdAt: today(),
      };

      setInvoices((prev) => [newInvoice, ...prev]);

      // Decrease stock and register movements
      cartItems.forEach((ci) => {
        const mov: Omit<StockMovement, "id"> = {
          productId: ci.product.id,
          productName: ci.product.name,
          type: "exit",
          quantity: ci.quantity,
          reason: "Vente client",
          date: today(),
          reference: invNumber,
          note: `Facture ${invNumber} - ${client.name}`,
        };
        // Inline version to avoid dependency issues
        const newMov: StockMovement = { ...mov, id: generateId("mov") };
        setMovements((prev) => [newMov, ...prev]);
        setProducts((prev) =>
          prev.map((p) =>
            p.id === ci.product.id
              ? {
                  ...p,
                  quantity: Math.max(0, p.quantity - ci.quantity),
                  updatedAt: today(),
                }
              : p,
          ),
        );
      });

      return newInvoice;
    },
    [getNextInvoiceNumber],
  );

  const updateInvoiceStatus = useCallback(
    (id: string, status: "paid" | "pending" | "cancelled") => {
      setInvoices((prev) =>
        prev.map((inv) => (inv.id === id ? { ...inv, status } : inv)),
      );
    },
    [],
  );

  const getInvoiceById = useCallback(
    (id: string) => invoices.find((inv) => inv.id === id),
    [invoices],
  );

  // ---------- Helpers ----------
  const getProductById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products],
  );

  const getCategoryById = useCallback(
    (id: string) => categories.find((c) => c.id === id),
    [categories],
  );

  const getLowStockProducts = useCallback(
    () => products.filter((p) => p.quantity > 0 && p.quantity <= p.minStock),
    [products],
  );

  const getOutOfStockProducts = useCallback(
    () => products.filter((p) => p.quantity === 0),
    [products],
  );

  const getStats = useCallback((): DashboardStats => {
    const totalEntries = movements
      .filter((m) => m.type === "entry")
      .reduce((sum, m) => sum + m.quantity, 0);
    const totalExits = movements
      .filter((m) => m.type === "exit")
      .reduce((sum, m) => sum + m.quantity, 0);
    return {
      totalProducts: products.length,
      totalStockValue: products.reduce(
        (sum, p) => sum + p.price * p.quantity,
        0,
      ),
      totalCostValue: products.reduce(
        (sum, p) => sum + p.costPrice * p.quantity,
        0,
      ),
      lowStockCount: products.filter(
        (p) => p.quantity > 0 && p.quantity <= p.minStock,
      ).length,
      outOfStockCount: products.filter((p) => p.quantity === 0).length,
      totalMovements: movements.length,
      totalEntries,
      totalExits,
      categoriesCount: categories.length,
    };
  }, [products, movements, categories]);

  return (
    <StockContext.Provider
      value={{
        products,
        categories,
        movements,
        invoices,
        clients,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        addMovement,
        addClient,
        createInvoice,
        updateInvoiceStatus,
        getInvoiceById,
        getProductById,
        getCategoryById,
        getStats,
        getLowStockProducts,
        getOutOfStockProducts,
        getNextInvoiceNumber,
      }}
    >
      {children}
    </StockContext.Provider>
  );
}

export function useStock() {
  const context = useContext(StockContext);
  if (!context) throw new Error("useStock must be used within StockProvider");
  return context;
}
