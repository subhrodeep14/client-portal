 import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { clientName, items, dueDate, notes } = body;

    // 🔴 VALIDATION (Prevents reduce crash)
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Items are required and must be an array" },
        { status: 400 }
      );
    }

    if (!clientName) {
      return NextResponse.json(
        { error: "Client name is required" },
        { status: 400 }
      );
    }

    // Temporary demo user (until auth added)
    const user = await prisma.user.upsert({
      where: { email: "demo@user.com" },
      update: {},
      create: {
        email: "demo@user.com",
        name: "Demo User",
      },
    });

    // Create client
    const client = await prisma.client.create({
      data: {
        name: clientName,
        userId: user.id,
      },
    });

    // ✅ SAFE total calculation
    const total = items.reduce(
      (sum: number, item: any) => {
        const quantity = Number(item.quantity) || 0;
        const price = Number(item.price) || 0;
        return sum + quantity * price;
      },
      0
    );

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNo: `INV-${Date.now()}`,
        dueDate: dueDate ? new Date(dueDate) : new Date(),
        notes: notes || "",
        total,
        userId: user.id,
        clientId: client.id,
        items: {
          create: items.map((item: any) => ({
            title: item.title || "Item",
            quantity: Number(item.quantity) || 0,
            price: Number(item.price) || 0,
            amount:
              (Number(item.quantity) || 0) *
              (Number(item.price) || 0),
          })),
        },
      },
      include: {
        client: true,
        items: true,
      },
    });

    return NextResponse.json(invoice);
  } catch (error) {
    console.error("INVOICE ERROR:", error);
    return NextResponse.json(
      { error: "Failed to create invoice" },
      { status: 500 }
    );
  }
}


export async function GET() {
  try {
    const invoices = await prisma.invoice.findMany({
      include: {
        client: true,  // 🔥 REQUIRED
        items: true,   // 🔥 REQUIRED for PDF + UI
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    console.log("INVOICES FROM DB:", invoices); // Debug log

    return NextResponse.json(invoices);
  } catch (error) {
    console.error("GET INVOICES ERROR:", error);
    return NextResponse.json(
      { error: "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}
