import { NextResponse } from 'next/server';

// We'll dynamically import the JS module at runtime to avoid static import resolution issues
// Note: use the explicit .js extension so Node/Next resolves the ESM file correctly
const PLAN_HANDLER_MODULE_PATH = '../../../components/api_plan_handler.js';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Ensure preferences is an array
        if (body && body.preferences && typeof body.preferences === 'string') {
            body.preferences = body.preferences.split(',').map((s: string) => s.trim()).filter(Boolean);
        }

        // Dynamically import the planHandler at runtime
        let planHandler: any;
        try {
            const mod = await import(PLAN_HANDLER_MODULE_PATH);
            planHandler = mod.planHandler || mod.default;
        } catch (impErr) {
            console.error('Failed to import planHandler module:', impErr);
            return new Response(JSON.stringify({ error: 'Internal server import error' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
        }

        const result = await planHandler({ body });

        if (result.error) {
            return new Response(JSON.stringify({ error: result.error }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        return new Response(JSON.stringify(result), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (err: any) {
        console.error('API /api/plan error:', err);
        return new Response(JSON.stringify({ error: 'Server error' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
}

export async function GET() {
    return new Response(JSON.stringify({ status: 'ready' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
}
