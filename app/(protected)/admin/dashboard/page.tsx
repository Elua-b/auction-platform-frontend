'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { userAPI, analyticsAPI, categoryAPI, productAPI } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, Users, BarChart3, Package, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import Header from '@/components/header'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts'

interface User {
  id: string
  name: string
  email: string
  userType: 'BUYER' | 'SELLER' | 'ADMIN'
  createdAt: string
}

interface PlatformAnalytics {
  totalUsers: number
  totalProducts: number
  totalAuctions: number
  totalRevenue: number
}

interface Category {
  id: string
  name: string
  description?: string
}

export default function AdminDashboard() {
  const router = useRouter()
  const { user, logout } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [analytics, setAnalytics] = useState<PlatformAnalytics | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (user?.userType !== 'ADMIN') {
      router.push('/')
    } else {
      loadData()
    }
  }, [user, router])

  const loadData = async () => {
    try {
      setLoading(true)
      const [usersData, analyticsData, categoriesData] = await Promise.all([
        userAPI.getAll(),
        analyticsAPI.getPlatform(),
        categoryAPI.getAll(),
      ])
      setUsers(usersData)
      setAnalytics(analyticsData)
      setCategories(categoriesData)
    } catch (err) {
      setError('Failed to load admin data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const chartData = [
    { name: 'Mon', value: 4500 },
    { name: 'Tue', value: 5200 },
    { name: 'Wed', value: 4800 },
    { name: 'Thu', value: 6100 },
    { name: 'Fri', value: 5900 },
    { name: 'Sat', value: 7200 },
    { name: 'Sun', value: 6800 },
  ]

  const pieData = [
    { name: 'Admin', value: 10 },
    { name: 'Sellers', value: 150 },
    { name: 'Buyers', value: 840 },
  ]

  const buyerCount = users.filter((u) => u.userType === 'BUYER').length
  const sellerCount = users.filter((u) => u.userType === 'SELLER').length

  return (
    <div className="min-h-screen bg-secondary p-8 md:p-12 text-foreground">
      <main className="mx-auto max-w-7xl space-y-12">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
               <div className="h-px w-6 bg-primary"></div>
               <span className="text-xs font-semibold text-muted-foreground leading-none">Institutional Protocol</span>
            </div>
            <h1 className="text-3xl text-foreground leading-none">Admin Control</h1>
          </div>
          <div className="flex gap-2 text-xs items-center bg-white px-4 py-2 rounded-full shadow-sm border border-stone-100">
              <span className="text-muted-foreground font-bold">CUNGURA</span>
              <span className="text-stone-200">/</span>
              <span className="text-primary font-semibold">Global Control</span>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="bg-red-50 border-red-100 text-primary rounded-sm shadow-sm p-6 mb-8">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs font-semibold ml-2">{error}</AlertDescription>
          </Alert>
        )}

        {/* Analytics Cards - "AuctionHub" Precision Red Header Style */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { label: 'Total Users', value: analytics?.totalUsers || '0', sub: `${buyerCount}B / ${sellerCount}S`, icon: Users },
            { label: 'Global Inventory', value: analytics?.totalProducts || '0', sub: 'Indexed Assets', icon: Package },
            { label: 'Active Theatre', value: analytics?.totalAuctions || '0', sub: 'Bidding Nodes', icon: BarChart3 },
            { label: 'Platform Yield', value: formatCurrency(analytics?.totalRevenue || 0), sub: 'Gross Volume', icon: BarChart3 }
          ].map((stat, idx) => (
            <Card key={idx} className="surface group flex items-center gap-4 p-6 transition-shadow hover:shadow-lg">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-primary transition-transform group-hover:scale-105">
                <stat.icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-serif text-3xl leading-none text-foreground">{stat.value}</span>
                <span className="mt-1.5 block text-sm text-muted-foreground">{stat.label}</span>
                <span className="mt-0.5 block text-xs text-primary/80">{stat.sub}</span>
              </span>
            </Card>
          ))}
        </div>

        {/* Charts Section - Shared Admin Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="bg-white border-none rounded-sm p-8 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-stone-50" />
            <div className="mb-8">
               <h3 className="text-xs text-muted-foreground mb-4">Flow Performance</h3>
               <div className="flex gap-8">
                  <div>
                     <p className="text-2xl font-semibold leading-none text-foreground tracking-tight">12,652</p>
                     <p className="text-[11px] text-muted-foreground uppercase font-semibold tracking-wider mt-2">API Calls</p>
                  </div>
                  <div>
                     <p className="text-2xl font-semibold leading-none text-foreground tracking-tight">99.9%</p>
                     <p className="text-[11px] text-muted-foreground uppercase font-semibold tracking-wider mt-2">Uptime</p>
                  </div>
               </div>
            </div>
            <div className="h-64 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11, fontWeight: 500, fill: 'hsl(var(--muted-foreground))'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fontWeight: 500, fill: 'hsl(var(--muted-foreground))'}} />
                  <Tooltip 
                    contentStyle={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderRadius: '4px', fontSize: '10px', fontWeight: '900' }}
                  />
                  <Line type="monotone" dataKey="value" stroke="hsl(var(--chart-1))" strokeWidth={4} dot={false} activeDot={{ r: 6, fill: "hsl(var(--chart-1))", strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="bg-white border-none rounded-sm p-8 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-stone-50" />
            <div className="mb-8">
               <h3 className="text-xs text-muted-foreground mb-4">Economic Index</h3>
               <p className="text-2xl font-semibold leading-none text-foreground tracking-tight">Optimized</p>
               <p className="text-[11px] text-muted-foreground uppercase font-semibold tracking-wider mt-2">Market Stability</p>
            </div>
            <div className="h-64 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11, fontWeight: 500, fill: 'hsl(var(--muted-foreground))'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fontWeight: 500, fill: 'hsl(var(--muted-foreground))'}} />
                  <Tooltip 
                    cursor={{ fill: "hsl(var(--secondary))" }}
                    contentStyle={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderRadius: '4px', fontSize: '10px', fontWeight: '900' }}
                  />
                  <Bar dataKey="value" fill="hsl(var(--chart-1))" radius={[2, 2, 0, 0]} barSize={8} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="bg-white border-none rounded-sm p-8 shadow-sm relative overflow-hidden flex flex-col items-center justify-center">
            <div className="absolute top-0 left-0 w-full h-1 bg-stone-50" />
            <div className="w-full mb-8">
               <h3 className="text-xs text-muted-foreground text-left mb-4">User Demographics</h3>
            </div>
            <div className="h-64 w-full relative mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={pieData} 
                    innerRadius={70} 
                    outerRadius={100} 
                    paddingAngle={0} 
                    dataKey="value" 
                    startAngle={90} 
                    endAngle={450}
                  >
                    <Cell fill="hsl(var(--chart-1))" />
                    <Cell fill="hsl(var(--chart-2))" />
                    <Cell fill="hsl(var(--chart-3))" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                 <p className="text-sm font-semibold text-foreground tracking-widest leading-none mb-1">UNITS</p>
                 <p className="text-3xl font-semibold text-foreground tracking-tight">{users.length}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="users" className="space-y-10">
          <TabsList className="bg-transparent border-b border-stone-200 p-0 h-auto rounded-xl flex gap-8">
            <TabsTrigger 
              value="users" 
              className="bg-transparent px-0 py-3 text-[13px] font-semibold transition-all data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-xl shadow-none text-muted-foreground hover:text-stone-600"
            >
              Registry ({users.length})
            </TabsTrigger>
            <TabsTrigger 
              value="categories" 
              className="bg-transparent px-0 py-3 text-[13px] font-semibold transition-all data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-xl shadow-none text-muted-foreground hover:text-stone-600"
            >
              Taxonomy ({categories.length})
            </TabsTrigger>
            <TabsTrigger 
              value="moderation" 
              className="bg-transparent px-0 py-3 text-[13px] font-semibold transition-all data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-xl shadow-none text-muted-foreground hover:text-stone-600"
            >
              Moderation
            </TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users" className="focus-visible:outline-none">
            <Card className="bg-white border-none overflow-hidden rounded-sm shadow-sm relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-stone-50" />
                <div className="overflow-x-auto">
                    <table className="w-full">
                    <thead>
                        <tr className="border-b border-stone-50 bg-stone-50/50">
                        <th className="text-left p-8 text-xs font-semibold text-muted-foreground">Identity</th>
                        <th className="text-left p-8 text-xs font-semibold text-muted-foreground">Communication</th>
                        <th className="text-left p-8 text-xs font-semibold text-muted-foreground">Classification</th>
                        <th className="text-left p-8 text-xs font-semibold text-muted-foreground">Registry Date</th>
                        <th className="text-center p-8 text-xs font-semibold text-muted-foreground">Protocol</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {loading ? (
                        <tr>
                            <td colSpan={5} className="p-24 text-center">
                                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                                <p className="text-xs font-semibold text-muted-foreground">Synchronizing Registry...</p>
                            </td>
                        </tr>
                        ) : users.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="p-24 text-center">
                                <p className="text-xs font-semibold text-muted-foreground leading-none">No records matching query.</p>
                            </td>
                        </tr>
                        ) : (
                        users.map((u) => (
                            <tr key={u.id} className="hover:bg-stone-50/50 transition-colors group">
                            <td className="p-8">
                                <p className="font-semibold text-foreground text-[13px] tracking-tight group-hover:text-primary transition-colors leading-none mb-1">{u.name}</p>
                                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">ID: {u.id.substring(0, 8)}</p>
                            </td>
                            <td className="p-8">
                                <p className="text-muted-foreground text-xs font-bold leading-none">{u.email}</p>
                            </td>
                            <td className="p-8">
                                <Badge variant="outline" className={`rounded-full px-2.5 py-0.5 font-semibold text-[11px] uppercase tracking-wider border-none ${
                                    u.userType === 'ADMIN' ? 'bg-accent text-accent-foreground' : 
                                    u.userType === 'SELLER' ? 'bg-stone-800 text-white' : 'bg-stone-100 text-stone-600'
                                }`}>
                                {u.userType}
                                </Badge>
                            </td>
                            <td className="p-8">
                                <p className="text-muted-foreground text-xs font-semibold">
                                {new Date(u.createdAt).toLocaleDateString()}
                                </p>
                            </td>
                            <td className="p-8 text-center">
                                <Button
                                variant="outline"
                                size="sm"
                                className="border-stone-200 text-muted-foreground hover:bg-primary/90 hover:text-white hover:border-stone-800 text-xs font-semibold px-6 h-9 transition-all bg-white"
                                >
                                Configure
                                </Button>
                            </td>
                            </tr>
                        ))
                        )}
                    </tbody>
                    </table>
                </div>
            </Card>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="focus-visible:outline-none space-y-10">
            <div className="max-w-xs">
                <Link href="/admin/categories/create">
                  <Button className="w-full bg-primary hover:bg-primary/95 text-white font-semibold text-xs h-14 px-10 shadow-lg shadow-primary/20 transition-all hover:translate-y-[-2px]">
                    <Plus className="w-4 h-4 mr-3" />
                    Expand Taxonomy
                  </Button>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((category) => (
                <Card key={category.id} className="bg-white border-none p-8 rounded-sm shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                <div className="absolute top-0 left-0 w-1 h-full bg-stone-100 group-hover:bg-primary transition-colors" />
                <div className="flex flex-col gap-8">
                    <div>
                        <h3 className="text-xl text-foreground group-hover:text-primary transition-colors leading-none mb-3">{category.name}</h3>
                        <p className="text-xs text-muted-foreground font-bold leading-relaxed line-clamp-2">{category.description || 'Global Platform Category'}</p>
                    </div>
                    <Link href={`/admin/categories/${category.id}`}>
                        <Button variant="outline" size="sm" className="w-full border-stone-200 text-muted-foreground hover:bg-primary/90 hover:text-white hover:border-stone-800 text-[11px] font-semibold uppercase tracking-wider h-10 transition-all bg-white">
                        Modify Protocol
                        </Button>
                    </Link>
                </div>
                </Card>
            ))}
            </div>
          </TabsContent>

          {/* Moderation Tab */}
          <TabsContent value="moderation" className="focus-visible:outline-none">
            <Card className="bg-white border-none p-24 text-center rounded-sm shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-stone-100" />
              <div className="w-16 h-16 bg-stone-50 text-stone-200 mx-auto mb-8 flex items-center justify-center rounded-full">
                  <AlertCircle className="w-8 h-8" />
              </div>
              <p className="text-foreground font-semibold tracking-tight text-xl mb-4 leading-none">Moderation Engine Offline</p>
              <p className="text-xs text-muted-foreground font-bold max-w-sm mx-auto leading-relaxed">
                Platform governance modules are in developmental phase. This will include product reviews, user reports, and institutional content moderation tools.
              </p>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
