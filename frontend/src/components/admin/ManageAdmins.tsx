import React, { useState } from 'react';
import { useGetAdmins, useAddAdmin, useRemoveAdmin } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { UserPlus, Trash2, Shield, Mail, User, AlertCircle } from 'lucide-react';
import type { Admin } from '../../backend';

export default function ManageAdmins() {
  const { data: admins, isLoading, error } = useGetAdmins();
  const addAdminMutation = useAddAdmin();
  const removeAdminMutation = useRemoveAdmin();

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [formError, setFormError] = useState('');

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!newName.trim()) {
      setFormError('Name is required.');
      return;
    }
    if (!newEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      setFormError('A valid email address is required.');
      return;
    }

    try {
      await addAdminMutation.mutateAsync({ name: newName.trim(), email: newEmail.trim().toLowerCase() });
      setNewName('');
      setNewEmail('');
    } catch (err: any) {
      setFormError(err?.message || 'Failed to add admin. Please try again.');
    }
  };

  const handleRemoveAdmin = async (id: bigint) => {
    try {
      await removeAdminMutation.mutateAsync(id);
    } catch (err: any) {
      // Error handled silently; UI will reflect state
    }
  };

  const formatDate = (timestamp: bigint) => {
    const ms = Number(timestamp) / 1_000_000;
    return new Date(ms).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const adminList: Admin[] = admins ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10">
          <Shield className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Manage Admins</h1>
          <p className="text-sm text-muted-foreground">Add or remove admin accounts for this store.</p>
        </div>
      </div>

      {/* Add Admin Form */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            Add New Admin
          </CardTitle>
          <CardDescription>Grant admin access by entering the person's name and email address.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddAdmin} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="admin-name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="admin-name"
                    placeholder="e.g. Ravi Kumar"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="pl-9"
                    disabled={addAdminMutation.isPending}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="admin-email"
                    type="email"
                    placeholder="e.g. ravi@example.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="pl-9"
                    disabled={addAdminMutation.isPending}
                  />
                </div>
              </div>
            </div>

            {formError && (
              <Alert variant="destructive" className="py-2">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" disabled={addAdminMutation.isPending} className="w-full sm:w-auto">
              {addAdminMutation.isPending ? (
                <>
                  <span className="animate-spin mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full inline-block" />
                  Adding...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Admin
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Admin List */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Current Admins
            {adminList.length > 0 && (
              <Badge variant="secondary" className="ml-1">
                {adminList.length}
              </Badge>
            )}
          </CardTitle>
          <CardDescription>All accounts with admin privileges.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-16 w-full rounded-lg" />
              ))}
            </div>
          ) : error ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Failed to load admins. Please refresh.</AlertDescription>
            </Alert>
          ) : adminList.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-6">No admins found.</p>
          ) : (
            <div className="space-y-3">
              {adminList.map((admin) => (
                <div
                  key={admin.id.toString()}
                  className="flex items-center justify-between p-4 rounded-lg border border-border bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Shield className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">{admin.name}</p>
                      <p className="text-sm text-muted-foreground truncate">{admin.email}</p>
                      <p className="text-xs text-muted-foreground/70 mt-0.5">
                        Added {formatDate(admin.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                    {admin.id === BigInt(1) && (
                      <Badge variant="default" className="text-xs hidden sm:flex">
                        Super Admin
                      </Badge>
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          disabled={adminList.length <= 1 || removeAdminMutation.isPending}
                          title={adminList.length <= 1 ? 'Cannot remove the last admin' : 'Remove admin'}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remove Admin Access?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will revoke admin access for <strong>{admin.name}</strong> ({admin.email}). They will
                            no longer be able to manage the store. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleRemoveAdmin(admin.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Remove Admin
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
