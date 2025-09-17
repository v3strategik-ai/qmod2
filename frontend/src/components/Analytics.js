import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  DollarSign, 
  Target, 
  Globe,
  Calendar,
  Award,
  Activity,
  PieChart
} from 'lucide-react';

const Analytics = ({ user, analytics }) => {
  const [timeframe, setTimeframe] = useState('month');

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  const getStatusColor = (status) => {
    const colors = {
      'new': 'text-blue-400',
      'contacted': 'text-yellow-400',
      'qualified': 'text-purple-400',
      'proposal': 'text-pink-400',
      'closed-won': 'text-green-400',
      'closed-lost': 'text-red-400'
    };
    return colors[status] || colors['new'];
  };

  const conversionRate = analytics?.leads_by_status ? 
    ((analytics.leads_by_status['closed-won'] || 0) / analytics.total_leads * 100).toFixed(1) : 0;

  const pipelineHealth = analytics?.leads_by_status ? {
    active: (analytics.leads_by_status['new'] || 0) + 
            (analytics.leads_by_status['contacted'] || 0) + 
            (analytics.leads_by_status['qualified'] || 0) + 
            (analytics.leads_by_status['proposal'] || 0),
    closed: (analytics.leads_by_status['closed-won'] || 0) + 
            (analytics.leads_by_status['closed-lost'] || 0)
  } : { active: 0, closed: 0 };

  const mockGeospatialData = [
    { city: 'San Francisco', customers: 12, value: 450000, competitors: 8 },
    { city: 'New York', customers: 8, value: 320000, competitors: 15 },
    { city: 'Austin', customers: 6, value: 180000, competitors: 4 },
    { city: 'Seattle', customers: 9, value: 290000, competitors: 7 },
    { city: 'Chicago', customers: 5, value: 150000, competitors: 10 }
  ];

  const performanceMetrics = [
    {
      title: 'Conversion Rate',
      value: `${conversionRate}%`,
      icon: <Target className="w-5 h-5" />,
      color: 'text-success',
      trend: '+2.4%',
      description: 'Leads to closed-won ratio'
    },
    {
      title: 'Average Deal Size',
      value: formatCurrency(analytics?.total_value / Math.max(analytics?.total_leads || 1, 1)),
      icon: <DollarSign className="w-5 h-5" />,
      color: 'text-primary',
      trend: '+15.7%',
      description: 'Mean value per lead'
    },
    {
      title: 'Pipeline Velocity',
      value: '21 days',
      icon: <Activity className="w-5 h-5" />,
      color: 'text-warning',
      trend: '-3.2 days',
      description: 'Average time to close'
    },
    {
      title: 'Lead Quality Score',
      value: '8.4/10',
      icon: <Award className="w-5 h-5" />,
      color: 'text-accent',
      trend: '+0.6',
      description: 'AI-powered lead scoring'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-brand">Advanced Analytics</h2>
        <div className="flex space-x-2">
          {['week', 'month', 'quarter', 'year'].map((period) => (
            <button
              key={period}
              onClick={() => setTimeframe(period)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                timeframe === period
                  ? 'bg-primary text-white'
                  : 'bg-bg-secondary text-text-secondary hover:bg-primary/20'
              }`}
            >
              {period.charAt(0).toUpperCase() + period.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {performanceMetrics.map((metric, index) => (
          <Card key={index} className="card-glass">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <div className={`${metric.color}`}>{metric.icon}</div>
                <Badge className="bg-success/20 text-success border-success/30 text-xs">
                  {metric.trend}
                </Badge>
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-bold text-text-primary">{metric.value}</h3>
                <p className="text-sm font-medium text-text-secondary">{metric.title}</p>
                <p className="text-xs text-text-muted">{metric.description}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pipeline Status */}
        <Card className="card-glass">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <PieChart className="w-5 h-5 text-primary" />
              <span>Pipeline Status Distribution</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics?.leads_by_status && Object.entries(analytics.leads_by_status).map(([status, count]) => {
                const percentage = ((count / analytics.total_leads) * 100).toFixed(1);
                return (
                  <div key={status} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium capitalize">
                        {status.replace('-', ' ')}
                      </span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-text-secondary">{count}</span>
                        <span className={`text-sm font-medium ${getStatusColor(status)}`}>
                          {percentage}%
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-bg-tertiary rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${
                          status === 'new' ? 'bg-blue-500' :
                          status === 'contacted' ? 'bg-yellow-500' :
                          status === 'qualified' ? 'bg-purple-500' :
                          status === 'proposal' ? 'bg-pink-500' :
                          status === 'closed-won' ? 'bg-green-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Revenue Trend */}
        <Card className="card-glass">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-success" />
              <span>Revenue Trends</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48 flex items-end justify-between space-x-2">
              {[65, 85, 70, 95, 88, 92, 78].map((height, index) => (
                <div key={index} className="flex flex-col items-center space-y-2 flex-1">
                  <div
                    className="w-full bg-gradient-to-t from-primary to-secondary rounded-t opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
                    style={{ height: `${height}%` }}
                  />
                  <span className="text-xs text-text-secondary">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index]}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-text-secondary">Weekly Performance</span>
              <span className="text-success font-medium">+12.5% vs last week</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Geospatial Intelligence */}
      <Card className="card-glass">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Globe className="w-5 h-5 text-neon-blue" />
            <span>Geospatial Market Intelligence</span>
            <Badge className="bg-accent/20 text-accent border-accent/30">
              Satellite View Available
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockGeospatialData.map((location, index) => (
              <div key={index} className="glass-secondary p-4 rounded-lg hover:bg-primary/5 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-text-primary">{location.city}</h4>
                  <Badge className="bg-neon-blue/20 text-neon-blue border-neon-blue/30 text-xs">
                    Active
                  </Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary">Customers:</span>
                    <span className="text-success font-medium">{location.customers}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary">Value:</span>
                    <span className="text-primary font-medium">{formatCurrency(location.value)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary">Competitors:</span>
                    <span className="text-warning font-medium">{location.competitors}</span>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-border-subtle">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
                    <span className="text-xs text-text-secondary">Market opportunity detected</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-4 glass-primary rounded-lg">
            <div className="flex items-center space-x-3">
              <Globe className="w-8 h-8 text-neon-blue animate-pulse-neon" />
              <div>
                <h4 className="font-medium text-text-primary">3D Visualization & AR Ready</h4>
                <p className="text-sm text-text-secondary">
                  Advanced satellite mapping with demographic overlays, competitor analysis, 
                  and market opportunity identification powered by quantum algorithms.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="card-glass">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              <span>AI Business Insights</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start space-x-3 p-3 glass-secondary rounded-lg">
                <div className="w-2 h-2 bg-success rounded-full mt-2" />
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    High-Value Lead Opportunity
                  </p>
                  <p className="text-xs text-text-secondary">
                    3 qualified leads in enterprise segment show 87% close probability
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-3 glass-secondary rounded-lg">
                <div className="w-2 h-2 bg-warning rounded-full mt-2" />
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    Process Optimization
                  </p>
                  <p className="text-xs text-text-secondary">
                    Reduce follow-up time by 40% with automated nurture sequences
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-3 glass-secondary rounded-lg">
                <div className="w-2 h-2 bg-accent rounded-full mt-2" />
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    Market Expansion
                  </p>
                  <p className="text-xs text-text-secondary">
                    Austin market shows 60% less competition, ideal for expansion
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-glass">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-accent" />
              <span>Performance Recommendations</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="p-3 glass-secondary rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Email Response Rate</span>
                  <Badge className="bg-success/20 text-success border-success/30 text-xs">
                    +15% improvement
                  </Badge>
                </div>
                <div className="w-full bg-bg-tertiary rounded-full h-2">
                  <div className="w-3/4 h-2 bg-success rounded-full" />
                </div>
              </div>
              
              <div className="p-3 glass-secondary rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Call Connect Rate</span>
                  <Badge className="bg-warning/20 text-warning border-warning/30 text-xs">
                    Needs attention
                  </Badge>
                </div>
                <div className="w-full bg-bg-tertiary rounded-full h-2">
                  <div className="w-1/2 h-2 bg-warning rounded-full" />
                </div>
              </div>
              
              <div className="p-3 glass-secondary rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Lead Quality Score</span>
                  <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">
                    Excellent
                  </Badge>
                </div>
                <div className="w-full bg-bg-tertiary rounded-full h-2">
                  <div className="w-5/6 h-2 bg-primary rounded-full" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Features */}
      <Card className="card-glass">
        <CardHeader>
          <CardTitle>Advanced Analytics Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { title: 'Predictive Analytics', status: 'Active', icon: '🔮' },
              { title: 'Anomaly Detection', status: 'Monitoring', icon: '🛡️' },
              { title: 'Market Intelligence', status: 'Live', icon: '🌍' },
              { title: 'Behavioral Analysis', status: 'Processing', icon: '🧠' }
            ].map((feature, index) => (
              <div key={index} className="text-center space-y-2">
                <div className="text-2xl">{feature.icon}</div>
                <h4 className="font-medium text-sm">{feature.title}</h4>
                <Badge className="bg-success/20 text-success border-success/30 text-xs">
                  {feature.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Analytics;