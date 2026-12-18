'use client'

import React from "react"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AlertCircle, Gavel, ArrowRight, ShieldCheck, Zap } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import Header from "@/components/header"

interface AuthPageProps {
  initialTab?: 'login' | 'register'
}

export default function AuthPage({ initialTab = 'login' }: AuthPageProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const { login, register } = useAuth()

  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    password: '',
    userType: 'BUYER' as 'BUYER' | 'SELLER',
  })

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      await login(loginForm.email, loginForm.password)
      const userType = localStorage.getItem('userType')
      if (userType === 'BUYER') router.push('/buyer/dashboard')
      else if (userType === 'SELLER') router.push('/seller/dashboard')
      else if (userType === 'ADMIN') router.push('/admin/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      await register(registerForm.name, registerForm.email, registerForm.password, registerForm.userType)
      const userType = localStorage.getItem('userType')
      if (userType === 'BUYER') router.push('/buyer/dashboard')
      else if (userType === 'SELLER') router.push('/seller/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-[480px]">

          {/* Heading */}
          <div className="mb-8 text-center">
            <p className="eyebrow mb-3">Welcome to Cungura</p>
            <h1 className="text-4xl md:text-5xl">Bid with confidence.</h1>
            <p className="mt-3 text-sm text-muted-foreground">Sign in to your account or create a new one to start bidding.</p>
          </div>

          {/* Auth Card */}
          <Card className="overflow-hidden rounded-3xl border border-border bg-card p-0 shadow-xl shadow-foreground/5">
            <Tabs defaultValue={initialTab} className="w-full">
              <div className="px-8 pt-8 md:px-12"><TabsList className="grid h-12 w-full grid-cols-2 rounded-full bg-secondary p-1">
                <TabsTrigger value="login" className="h-full rounded-full text-sm font-medium text-muted-foreground transition-all data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                  Sign In
                </TabsTrigger>
                <TabsTrigger value="register" className="h-full rounded-full text-sm font-medium text-muted-foreground transition-all data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                  Create Agent
                </TabsTrigger>
              </TabsList></div>

              {/* Login Tab */}
              <TabsContent value="login" className="p-8 md:p-12 space-y-8 animate-in fade-in duration-300">
                {error && (
                  <Alert variant="destructive" className="rounded-xl border-destructive/20 bg-destructive/5 text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-xs font-semibold">{error}</AlertDescription>
                  </Alert>
                )}

                <form onSubmit={handleLogin} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">Email</label>
                    <Input
                      type="email"
                      placeholder="email@protocol.com"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      className="h-12 rounded-xl border border-border bg-secondary/50 px-4 text-sm placeholder:text-muted-foreground/60 focus-visible:bg-card focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">Password</label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      className="h-12 rounded-xl border border-border bg-secondary/50 px-4 text-sm placeholder:text-muted-foreground/60 focus-visible:bg-card focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary tracking-widest"
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="mt-2 h-12 w-full gap-2 text-sm font-medium shadow-lg shadow-primary/15"
                  >
                    {isLoading ? 'Synchronizing...' : (
                      <>
                        Authorize Access
                        <ArrowRight className="w-4 h-4 ml-3" />
                      </>
                    )}
                  </Button>
                </form>

                <div className="flex items-center gap-4 py-4">
                   <div className="h-px flex-1 bg-border"></div>
                   <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">or</span>
                   <div className="h-px flex-1 bg-border"></div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="flex flex-col items-center gap-2 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all cursor-not-allowed">
                      <ShieldCheck className="w-6 h-6 text-muted-foreground" />
                      <span className="text-[11px] font-semibold uppercase tracking-wider">Registry ID</span>
                   </div>
                   <div className="flex flex-col items-center gap-2 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all cursor-not-allowed">
                      <Zap className="w-6 h-6 text-muted-foreground" />
                      <span className="text-[11px] font-semibold uppercase tracking-wider">Biometrics</span>
                   </div>
                </div>
              </TabsContent>

              {/* Register Tab */}
              <TabsContent value="register" className="p-8 md:p-12 space-y-8 animate-in fade-in duration-300">
                {error && (
                  <Alert variant="destructive" className="rounded-xl border-destructive/20 bg-destructive/5 text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-xs font-semibold">{error}</AlertDescription>
                  </Alert>
                )}

                <form onSubmit={handleRegister} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">Agent Name</label>
                    <Input
                      type="text"
                      placeholder="Full Name"
                      value={registerForm.name}
                      onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                      className="h-12 rounded-xl border border-border bg-secondary/50 px-4 text-sm placeholder:text-muted-foreground/60 focus-visible:bg-card focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">Email</label>
                    <Input
                      type="email"
                      placeholder="email@protocol.com"
                      value={registerForm.email}
                      onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                      className="h-12 rounded-xl border border-border bg-secondary/50 px-4 text-sm placeholder:text-muted-foreground/60 focus-visible:bg-card focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">Password</label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={registerForm.password}
                      onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                      className="h-12 rounded-xl border border-border bg-secondary/50 px-4 text-sm placeholder:text-muted-foreground/60 focus-visible:bg-card focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary tracking-widest"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">Operational Role</label>
                    <select
                      value={registerForm.userType}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          userType: e.target.value as 'BUYER' | 'SELLER',
                        })
                      }
                      className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-border bg-secondary/50 px-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="BUYER">Buyer (Investor)</option>
                      <option value="SELLER">Seller (Authority)</option>
                    </select>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="mt-2 h-12 w-full gap-2 text-sm font-medium shadow-lg shadow-primary/15"
                  >
                    {isLoading ? 'Registering Agent...' : (
                      <>
                        Initiate Portal
                        <Gavel className="w-4 h-4 ml-3" />
                      </>
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </Card>

          {/* Footer */}
          <div className="mt-12 text-center">
             <p className="text-xs text-muted-foreground">
               © 2026 CUNGURA Protocol. All Rights Reserved.
             </p>
          </div>
        </div>
      </main>
    </div>
  )
}
