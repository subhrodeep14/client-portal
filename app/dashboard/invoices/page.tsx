'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import InvoicePDF from '../../components/InvoicePDF'
import axios from 'axios'

interface Invoice {
  id: string
  clientName: string
  clientEmail?: string
  description?: string
  amount: number
  status: string
  invoiceNumber: string
  createdAt: string
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchInvoices()
  }, [])

  // const fetchInvoices = async () => {
  //   try {
  //     const res = await fetch('/api/invoices')
  //     const data = await res.json()
  //     setInvoices(data)
  //   } catch (error) {
  //     console.error('Failed to fetch invoices:', error)
  //   } finally {
  //     setLoading(false)
  //   }
  // }

// const fetchInvoices = async () => {
//   try {
//     const res = await axios('/api/invoices')

//     if (!res.ok) {
//       throw new Error("Failed to fetch invoices")
//     }

//     const data = await res.json()

//     // 🔥 Transform Prisma API data → Dashboard format
//     const formatted = data.map((inv: any) => ({
//       id: inv.id,
//       clientName: inv.client?.name || "Unknown Client",
//       clientEmail: inv.client?.email || "",
//       description: inv.notes || "",
//       amount: inv.total || 0, // Prisma uses total
//       status: inv.status || "PENDING",
//       invoiceNumber: inv.invoiceNo || "N/A", // Prisma uses invoiceNo
//       createdAt: inv.createdAt,
//       items: inv.items || [],
//     }))

//     setInvoices(formatted)
//   } catch (error) {
//     console.error('Failed to fetch invoices:', error)
//   } finally {
//     setLoading(false)
//   }
// }
const fetchInvoices = async () => {
  try {
    const res = await axios.get('/api/invoices');

    // 🔥 axios data is inside res.data (NOT res.json())
    const data = res.data;

    // Transform Prisma API → UI format
    const formatted = data.map((inv: any) => ({
      id: inv.id,
      clientName: inv.client?.name || "Unknown Client",
      clientEmail: inv.client?.email || "",
      description: inv.notes || "",
      amount: inv.total || 0,
      status: inv.status || "PENDING",
      invoiceNumber: inv.invoiceNo || "N/A",
      createdAt: inv.createdAt,
      items: inv.items || [],
    }));

    setInvoices(formatted);
  } catch (error) {
    console.error('Failed to fetch invoices:', error);
  } finally {
    setLoading(false);
  }
};

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading invoices...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Invoices</h1>
            <p className="text-xl text-gray-600 mt-2">
              {invoices.length} invoice{invoices.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Link
            href="/dashboard/invoices/create"
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl"
          >
            + New Invoice
          </Link>
        </div>

        <div className="grid gap-6">
          {invoices.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 bg-gray-100 rounded-3xl mx-auto mb-6 flex items-center justify-center">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-2">No invoices yet</h3>
              <p className="text-gray-600 mb-6">
                Create your first invoice to get started.
              </p>
              <Link
                href="/dashboard/invoices/create"
                className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-blue-800 transition-all"
              >
                Create Invoice
              </Link>
            </div>
          ) : (
            invoices.map((invoice) => (
              <div
                key={invoice.id}
                className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-200"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">
                      {invoice.clientName}
                    </h3>
                    {invoice.clientEmail && (
                      <p className="text-gray-600 mb-4">{invoice.clientEmail}</p>
                    )}
                    <div className="flex flex-wrap gap-4 text-sm">
                      <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full">
                        #{invoice.invoiceNumber.slice(-8)}
                      </span>
                      <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full">
                        ₹{invoice.amount.toLocaleString()}
                      </span>
                      {invoice.description && (
                        <span className="px-3 py-1 bg-blue-50 text-blue-800 rounded-full max-w-xs truncate">
                          {invoice.description}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                    <span
                      className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap ${
                        invoice.status === 'DRAFT'
                          ? 'bg-yellow-100 text-yellow-800'
                          : invoice.status === 'PAID'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {invoice.status}
                    </span>
                    <InvoicePDF invoice={invoice} />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
