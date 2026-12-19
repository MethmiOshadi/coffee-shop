import { NextResponse } from 'next/server';
import dbConnect from '../../lib/dbConnect';
import MenuItem from '../../models/MenuItem';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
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
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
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

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Item ID is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const updatedItem = await MenuItem.findByIdAndUpdate(id, updateData, {
      new: true,
    });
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

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Item ID is required' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await MenuItem.findByIdAndDelete(id);
    return NextResponse.json(
      { success: true, message: 'Item deleted successfully' },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to delete item' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}