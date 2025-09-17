import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  Users, 
  User, 
  Shield, 
  UserCheck, 
  Settings,
  Crown,
  Calendar
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const UserManagement = ({ user }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/admin/users`, { withCredentials: true });
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      await axios.put(`${API}/admin/users/${userId}/role`, null, {
        params: { role: newRole },
        withCredentials: true
      });
      toast.success('User role updated successfully');
      fetchUsers();
    } catch (error) {
      console.error('Error updating user role:', error);
      toast.error('Failed to update user role');
    }
  };

  const getRoleBadge = (role) => {
    if (role === 'admin') {
      return (
        <Badge className="bg-primary/20 text-primary border-primary/30">
          <Crown className="w-3 h-3 mr-1" />
          Administrator
        </Badge>
      );
    }
    return (
      <Badge className="bg-secondary/20 text-secondary border-secondary/30">
        <User className="w-3 h-3 mr-1" />
        Employee
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-brand">User Management</h2>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{users.length}</div>
            <div className="text-sm text-text-secondary">Total Users</div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="card-glass">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">Administrators</p>
                <p className="text-2xl font-bold text-primary">
                  {users.filter(u => u.role === 'admin').length}
                </p>
              </div>
              <Crown className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-glass">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">Employees</p>
                <p className="text-2xl font-bold text-secondary">
                  {users.filter(u => u.role === 'employee').length}
                </p>
              </div>
              <Users className="w-8 h-8 text-secondary" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-glass">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">Active Users</p>
                <p className="text-2xl font-bold text-success">
                  {users.filter(u => u.is_active).length}
                </p>
              </div>
              <UserCheck className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users List */}
      <Card className="card-glass">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-primary" />
            <span>System Users</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.map((userData) => (
              <div key={userData.id} className="flex items-center justify-between p-4 glass-secondary rounded-lg hover:bg-primary/5 transition-all">
                <div className="flex items-center space-x-4">
                  <img
                    src={userData.picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=8B5CF6&color=fff`}
                    alt={userData.name}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <div className="flex items-center space-x-3">
                      <h3 className="font-medium text-text-primary">{userData.name}</h3>
                      {userData.id === user.id && (
                        <Badge className="bg-accent/20 text-accent border-accent/30 text-xs">
                          You
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-text-secondary">{userData.email}</p>
                    <div className="flex items-center space-x-4 mt-1">
                      <div className="flex items-center space-x-1 text-xs text-text-muted">
                        <Calendar className="w-3 h-3" />
                        <span>Joined {new Date(userData.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div className={`w-2 h-2 rounded-full ${userData.is_active ? 'bg-success' : 'bg-error'}`} />
                        <span className="text-xs text-text-muted">
                          {userData.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  {getRoleBadge(userData.role)}
                  
                  {userData.id !== user.id && (
                    <Select
                      value={userData.role}
                      onValueChange={(newRole) => updateUserRole(userData.id, newRole)}
                    >
                      <SelectTrigger className="w-40 bg-bg-secondary border-border-subtle">
                        <Settings className="w-4 h-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="employee">
                          <div className="flex items-center space-x-2">
                            <User className="w-4 h-4" />
                            <span>Employee</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="admin">
                          <div className="flex items-center space-x-2">
                            <Crown className="w-4 h-4" />
                            <span>Administrator</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>
            ))}
          </div>

          {users.length === 0 && (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-medium text-text-primary mb-2">No users found</h3>
              <p className="text-text-secondary">Users will appear here as they join the system.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Role Permissions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="card-glass">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Crown className="w-5 h-5 text-primary" />
              <span>Administrator Permissions</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              'Full system access and configuration',
              'User management and role assignment',
              'Lead creation, editing, and deletion',
              'Access to all analytics and reports',
              'AI copilot advanced features',
              'System integrations and settings'
            ].map((permission, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-primary rounded-full" />
                <span className="text-sm text-text-secondary">{permission}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="card-glass">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="w-5 h-5 text-secondary" />
              <span>Employee Permissions</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              'View and edit assigned leads only',
              'Access to personal dashboard',
              'Basic analytics for own leads',
              'AI copilot for lead insights',
              'Create and update lead notes',
              'View company-wide statistics'
            ].map((permission, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-secondary rounded-full" />
                <span className="text-sm text-text-secondary">{permission}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Security Notice */}
      <Card className="card-glass border-warning/30">
        <CardContent className="p-6">
          <div className="flex items-start space-x-3">
            <Shield className="w-6 h-6 text-warning flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-medium text-warning mb-2">Security & Access Control</h4>
              <p className="text-sm text-text-secondary">
                modQ employs bank-level security with role-based access control. All user activities 
                are logged and monitored. Administrator changes are tracked for compliance and security auditing.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserManagement;