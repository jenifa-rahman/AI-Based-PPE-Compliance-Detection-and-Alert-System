import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { name, email, employee_id, password } = await request.json()

    if (!name || !email || !employee_id || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const backendResponse = await fetch('http://127.0.0.1:8000/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        email,
        employee_id,
        password
      }),
    })

    const data = await backendResponse.json()

    if (!backendResponse.ok) {
      return NextResponse.json(
        {
          error: Array.isArray(data.detail)
            ? data.detail[0].msg
            : data.detail || 'Signup failed'
        },
        { status: backendResponse.status }
      )
    }

    return NextResponse.json({ success: true }, { status: 201 })

  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
