import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Awaiting the params
    const { id } = await params;
    const propertyId = id;
    
    // In a real app, I will fetch from a database
    // For now, returning mock data
    const mockProperty = {
      id: parseInt(propertyId),
      name: `Property ${propertyId}`,
      description: `This is a beautiful property with ID ${propertyId}. It features modern amenities and comfortable accommodations.`,
      amenities: ['WiFi', 'Kitchen', 'Parking', 'Air Conditioning', 'TV', 'Washer'],
      images: [],
      averageRating: 4.5,
      totalReviews: 12
    };

    return NextResponse.json(mockProperty);
  } catch (error) {
    console.error('Error fetching property details:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}