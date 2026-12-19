import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect from '../../lib/dbConnect';
import MenuItem from '../../models/MenuItem';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  Pragma: 'no-cache',
  Expires: '0',
};

// GET: Read all menu items
export async function GET() {
  try {
    await dbConnect();
    const items = await MenuItem.find({})
      .select('name category price description image createdAt')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      { success: true, data: items },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch items' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

// POST: Create a new menu item
export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const newItem = await MenuItem.create(body);
    return NextResponse.json(
      { success: true, data: newItem },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to create item' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

// PUT: Update an existing menu item
export async function PUT(request: Request) {
  try {
    await dbConnect();
    const { id, ...updateData } = await request.json();

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Valid Item ID is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const updatedItem = await MenuItem.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updatedItem) {
      return NextResponse.json(
        { success: false, error: 'Item not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { success: true, data: updatedItem },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to update item' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

// DELETE: Remove a menu item by ID
export async function DELETE(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Valid Item ID is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const deleted = await MenuItem.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Item not found' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { success: true, deletedId: id, message: 'Item deleted successfully' },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to delete item' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}