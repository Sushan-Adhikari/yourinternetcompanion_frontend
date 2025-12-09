
import React, { useState } from 'react';
import { Mail, Lock, User, ArrowLeft } from 'lucide-react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { AuthState } from '../types';
import { api } from '../services/api';

interface AuthProps {
  onAuthenticated: (isNewUser?: boolean) => void;
  initialState?: AuthState;
}

export const Auth: React.FC<AuthProps> = ({ onAuthenticated, initialState = 'LOGIN' }) => {
  const [authState, setAuthState] = useState<AuthState>(initialState);
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
        if (authState === 'LOGIN') {
            await api.auth.login(email, password);
            onAuthenticated(false);
        } else if (authState === 'REGISTER') {
            // In a real app, this would trigger email sending
            setAuthState('OTP');
        } else if (authState === 'OTP') {
            const isValid = await api.auth.verifyOtp(otp.join(''));
            if (isValid) {
                await api.auth.register({ name, email });
                onAuthenticated(true); // Flag as new user
            } else {
                alert("Invalid OTP (Use 1234)");
            }
        } else if (authState === 'FORGOT_PASSWORD') {
            alert('Password reset link sent!');
            setAuthState('LOGIN');
        }
    } catch (err) {
        console.error(err);
        alert("Authentication failed");
    } finally {
        setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      
      // Auto-focus next input
      if (value && index < 3) {
          const nextInput = document.getElementById(`otp-${index + 1}`);
          nextInput?.focus();
      }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-12 transition-colors duration-300">
      <div className="w-full max-w-md flex flex-col items-center">
        <div className="w-full bg-white dark:bg-slate-900 p-8 md:p-10 rounded-3xl shadow-xl shadow-slate-200 dark:shadow-none border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-300">
          
          {authState === 'OTP' ? (
            <div className="text-center">
               <h2 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">Enter Code</h2>
               <p className="text-slate-500 dark:text-slate-400 mb-8">We sent a 4-digit code to {email}. <br/><span className="text-xs">(Hint: 1234)</span></p>
               <div className="flex gap-4 justify-center mb-8">
                  {otp.map((digit, i) => (
                      <input 
                        key={i} 
                        id={`otp-${i}`}
                        className="w-14 h-14 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-center text-2xl font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 outline-none transition-all" 
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        autoFocus={i === 0}
                      />
                  ))}
               </div>
               <Button className="w-full mb-4" onClick={handleSubmit} isLoading={loading}>Verify & Enter</Button>
               <button onClick={() => setAuthState('REGISTER')} className="text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 text-sm">Wrong email?</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="w-full">
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                  {authState === 'LOGIN' ? 'Welcome Back' : authState === 'REGISTER' ? 'Join the Circle' : 'Reset Password'}
                </h2>
                <p className="text-slate-500 dark:text-slate-400">
                  {authState === 'LOGIN' ? 'Enter your details to access your account.' : authState === 'REGISTER' ? 'Start your journey with us today.' : 'Enter email to receive reset link.'}
                </p>
              </div>

              <div className="space-y-4 mb-8">
                {authState === 'REGISTER' && (
                  <Input 
                    icon={<User size={18}/>} 
                    placeholder="Full Name" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required 
                  />
                )}
                <Input 
                    icon={<Mail size={18}/>} 
                    type="email" 
                    placeholder="Email Address" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                />
                {authState !== 'FORGOT_PASSWORD' && (
                  <Input 
                    icon={<Lock size={18}/>} 
                    type="password" 
                    placeholder="Password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required 
                  />
                )}
              </div>

              {authState === 'LOGIN' && (
                  <div className="flex items-center justify-between mb-8">
                      <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500 bg-slate-50 dark:bg-slate-800"/>
                          <span className="text-sm text-slate-600 dark:text-slate-400">Remember me</span>
                      </label>
                      <button type="button" onClick={() => setAuthState('FORGOT_PASSWORD')} className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700">Forgot Password?</button>
                  </div>
              )}

              <Button type="submit" className="w-full" size="lg" isLoading={loading}>
                {authState === 'LOGIN' ? 'Sign In' : authState === 'REGISTER' ? 'Create Account' : 'Send Reset Link'}
              </Button>
            </form>
          )}

          <div className="mt-8 text-center border-t border-slate-100 dark:border-slate-800 pt-6">
            {authState === 'LOGIN' ? (
              <p className="text-slate-600 dark:text-slate-400">
                Don't have an account? <button onClick={() => setAuthState('REGISTER')} className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Sign up</button>
              </p>
            ) : (
              <button onClick={() => setAuthState('LOGIN')} className="flex items-center justify-center gap-2 w-full text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium">
                <ArrowLeft size={16} /> Back to Login
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
