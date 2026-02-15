'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'

interface FormData {
  clientName: string
  clientEmail: string
  amount: string
  description: string
}

export default function CreateInvoice() {
  const [form, setForm] = useState<FormData>({
    clientName: '',
    clientEmail: '',
    amount: '',
    description: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()
//     setLoading(true)
//     setError('')

//     try {
//       const res = await fetch('/api/invoices', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(form)
//       })

//       if (res.ok) {
//         router.push('/dashboard/invoices')
//         router.refresh() // Revalidate data
//       } else {
//         const data = await res.json()
//         setError(data.error || 'Failed to create invoice')
//       }
//     } catch (err) {
//       setError('Network error. Please try again.')
//     } finally {
//       setLoading(false)
//     }
//   }
// const handleSubmit = async () => {
//   if (!clientName) {
//     alert("Client name is required");
//     return;
//   }

//   if (items.length === 0) {
//     alert("Add at least one item");
//     return;
//   }

//   try {
//     const res = await axios.post("/api/invoices", {
//       clientName,
//       dueDate,
//       notes,
//       items: items.map((item) => ({
//         title: item.title || "Service",
//         quantity: Number(item.quantity) || 0,
//         price: Number(item.price) || 0,
//       })),
//     });

//     console.log(res.data);
//     alert("Invoice Created Successfully!");
//   } catch (error: any) {
//     console.error(error);
//     alert(error?.response?.data?.error || "Error creating invoice");
//   }
// };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault(); // 🔥 prevents page reload
  setLoading(true);
  setError("");

  try {
    // Validation
    if (!form.clientName.trim()) {
      setError("Client name is required");
      setLoading(false);
      return;
    }

    if (!form.amount || Number(form.amount) <= 0) {
      setError("Valid amount is required");
      setLoading(false);
      return;
    }

    // Convert your simple form → backend invoice structure
    const payload = {
      clientName: form.clientName,
      dueDate: new Date().toISOString(),
      notes: form.description || "",
      items: [
        {
          title: form.description || "Service",
          quantity: 1,
          price: Number(form.amount),
        },
      ],
    };

    const res = await axios.post("/api/invoices", payload);

    if (res.status === 200) {
      router.push("/dashboard/invoices");
      router.refresh();
    }
  } catch (error: any) {
    console.error(error);
    setError(
      error?.response?.data?.error ||
      "Failed to create invoice. Please try again."
    );
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Create New Invoice
          </h1>
          <p className="text-xl text-gray-600">
            Fill in the details to generate your invoice
          </p>
        </div>

        <div className="bg-white shadow-xl rounded-2xl p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Client Name *
              </label>
              <input
                type="text"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                className="w-full px-4 py-3 border text-black border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="John Doe"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Client Email
              </label>
              <input
                type="email"
                value={form.clientEmail}
                onChange={(e) => setForm({ ...form, clientEmail: e.target.value })}
                className="w-full px-4 py-3 border text-black border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="john@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full px-4 py-3 border text-black border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="1500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-3 border text-black border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"
                placeholder="Website design services..."
              />
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Invoice'
                )}
              </button>
              <button
                type="button"
                onClick={() => router.push('/dashboard/invoices')}
                className="px-6 py-4 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
