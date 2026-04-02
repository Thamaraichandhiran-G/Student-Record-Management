import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Home } from 'lucide-react';
import { Button } from '../components/ui';

const Unauthorized = () => {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center border border-slate-100">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ShieldAlert size={40} className="text-red-600" />
                </div>

                <h1 className="text-3xl font-bold text-slate-900 mb-2">Access Denied</h1>
                <p className="text-slate-600 mb-8">
                    You don't have permission to access this page. Please contact your administrator if you believe this is a mistake.
                </p>

                <div className="space-y-3">
                    <Link to="/">
                        <Button className="w-full bg-[#083344] hover:bg-[#164e63]">
                            <Home size={18} className="mr-2" />
                            Return to Home
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Unauthorized;
