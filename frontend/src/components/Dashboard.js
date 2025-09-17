import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Users, 
  TrendingUp, 
  DollarSign, 
  Brain,
  Plus,
  Settings,
  LogOut,
  MessageSquare,
  BarChart3,
  User,
  Building,
  Phone,
  Mail,
  Calendar,
  Target,
  MapPin
} from 'lucide-react';

// Components
import LeadManagement from './LeadManagement';
import AICopilot from './AICopilot';
import Analytics from './Analytics';
import UserManagement from './UserManagement';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [analytics, setAnalytics] = useState(null);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch analytics
      const analyticsResponse = await axios.get(`${API}/analytics/dashboard`, {
        withCredentials: true
      });
      setAnalytics(analyticsResponse.data);

      // Fetch leads
      const leadsResponse = await axios.get(`${API}/leads`, {
        withCredentials: true
      });
      setLeads(leadsResponse.data);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'new': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      'contacted': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      'qualified': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      'proposal': 'bg-pink-500/20 text-pink-400 border-pink-500/30',
      'closed-won': 'bg-green-500/20 text-green-400 border-green-500/30',
      'closed-lost': 'bg-red-500/20 text-red-400 border-red-500/30'
    };
    return colors[status] || colors['new'];
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-primary circuit-pattern flex items-center justify-center">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-primary circuit-pattern">
      {/* Header */}
      <header className="glass-primary border-b border-border-primary">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img 
                src="https://customer-assets.emergentagent.com/job_3e5f9cc3-99b2-461c-a85d-ab0b56a8f8ca/artifacts/9yzpt6u0_m1.PNG" 
                alt="modQ Logo" 
                className="w-10 h-10"
              />
              <h1 className="text-brand text-2xl">modQ</h1>
              <Badge className="bg-primary/20 text-primary border-primary/30">
                {user.role === 'admin' ? 'Administrator' : 'Employee'}
              </Badge>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <img 
                  src={user.picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=8B5CF6&color=fff`}
                  alt={user.name}
                  className="w-8 h-8 rounded-full"
                />
                <span className="text-text-primary font-medium">{user.name}</span>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={onLogout}
                className="btn-secondary"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Dashboard Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="glass-secondary p-1 grid grid-cols-5 w-fit">
              <TabsTrigger value="overview" className="flex items-center space-x-2">
                <BarChart3 className="w-4 h-4" />
                <span>Overview</span>
              </TabsTrigger>
              <TabsTrigger value="leads" className="flex items-center space-x-2">
                <Users className="w-4 h-4" />
                <span>Leads</span>
              </TabsTrigger>
              <TabsTrigger value="ai-copilot" className="flex items-center space-x-2">
                <Brain className="w-4 h-4" />
                <span>AI Copilot</span>
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4" />
                <span>Analytics</span>
              </TabsTrigger>
              {user.role === 'admin' && (
                <TabsTrigger value="users" className="flex items-center space-x-2">
                  <Settings className="w-4 h-4" />
                  <span>Users</span>
                </TabsTrigger>
              )}
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Analytics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="card-glass">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-text-secondary">
                      Total Leads
                    </CardTitle>
                    <Users className="h-4 w-4 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-text-primary">
                      {analytics?.total_leads || 0}
                    </div>
                  </CardContent>
                </Card>

                <Card className="card-glass">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-text-secondary">
                      Pipeline Value
                    </CardTitle>
                    <DollarSign className="h-4 w-4 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-text-primary">
                      {formatCurrency(analytics?.total_value)}
                    </div>
                  </CardContent>
                </Card>

                <Card className="card-glass">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-text-secondary">
                      Qualified Leads
                    </CardTitle>
                    <Target className="h-4 w-4 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-text-primary">
                      {analytics?.leads_by_status?.qualified || 0}
                    </div>
                  </CardContent>
                </Card>

                <Card className="card-glass">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-text-secondary">
                      Closed Won
                    </CardTitle>
                    <TrendingUp className="h-4 w-4 text-success" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-success">
                      {analytics?.leads_by_status?.['closed-won'] || 0}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Leads */}
              <Card className="card-glass">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Recent Leads
                    <Button 
                      size="sm" 
                      className="btn-primary"
                      onClick={() => setActiveTab('leads')}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      View All
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {leads.slice(0, 5).map((lead) => (
                      <div key={lead.id} className="flex items-center justify-between p-4 glass-secondary rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                            <User className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-medium text-text-primary">{lead.name}</h4>
                            <div className="flex items-center space-x-4 text-sm text-text-secondary">
                              <span className="flex items-center">
                                <Building className="w-3 h-3 mr-1" />
                                {lead.company || 'No company'}
                              </span>
                              <span className="flex items-center">
                                <Mail className="w-3 h-3 mr-1" />
                                {lead.email}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <Badge className={getStatusColor(lead.status)}>
                            {lead.status.replace('-', ' ')}
                          </Badge>
                          <div className="text-right">
                            <div className="font-medium text-text-primary">
                              {formatCurrency(lead.value)}
                            </div>
                            <div className="text-sm text-text-secondary">
                              {new Date(lead.created_at).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Leads Tab */}
            <TabsContent value="leads">
              <LeadManagement user={user} onLeadsUpdate={fetchDashboardData} />
            </TabsContent>

            {/* AI Copilot Tab */}
            <TabsContent value="ai-copilot">
              <AICopilot user={user} />
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics">
              <Analytics user={user} analytics={analytics} />
            </TabsContent>

            {/* Users Tab (Admin Only) */}
            {user.role === 'admin' && (
              <TabsContent value="users">
                <UserManagement user={user} />
              </TabsContent>
            )}
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;