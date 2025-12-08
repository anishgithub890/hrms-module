'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, MessageSquare, User } from 'lucide-react';
import { socialCrmApi, SocialProfile, SocialInteraction } from '@/lib/api/social-crm';
import { Badge } from '@/components/ui/badge';
import toast from 'react-hot-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useRealtime } from '@/lib/contexts/realtime-context';
import { PermissionGuard } from '@/components/auth/permission-guard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SocialProfileForm } from '@/components/crm/social-profile-form';
import { SocialInteractionForm } from '@/components/crm/social-interaction-form';

export default function SocialCRMPage() {
  const { subscribe, isConnected } = useRealtime();
  const [activeTab, setActiveTab] = useState<'profiles' | 'interactions'>('profiles');
  const [profiles, setProfiles] = useState<SocialProfile[]>([]);
  const [interactions, setInteractions] = useState<SocialInteraction[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<SocialProfile | null>(null);
  const [selectedInteraction, setSelectedInteraction] = useState<SocialInteraction | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'profile' | 'interaction'; id: string; name: string } | null>(null);

  const fetchProfiles = useCallback(async () => {
    setLoading(true);
    try {
      const response = await socialCrmApi.getSocialProfiles({
        page,
        limit: 10,
      });
      setProfiles(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch social profiles');
    } finally {
      setLoading(false);
    }
  }, [page]);

  const fetchInteractions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await socialCrmApi.getSocialInteractions({
        page,
        limit: 10,
      });
      setInteractions(response.data || []);
      setTotal(response.pagination?.total || 0);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch social interactions');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    if (activeTab === 'profiles') {
      fetchProfiles();
    } else {
      fetchInteractions();
    }
  }, [activeTab, fetchProfiles, fetchInteractions]);

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeProfileCreated = subscribe('social_profile.created', () => {
      if (activeTab === 'profiles') fetchProfiles();
    });
    const unsubscribeProfileUpdated = subscribe('social_profile.updated', () => {
      if (activeTab === 'profiles') fetchProfiles();
    });
    const unsubscribeProfileDeleted = subscribe('social_profile.deleted', () => {
      if (activeTab === 'profiles') fetchProfiles();
    });

    const unsubscribeInteractionCreated = subscribe('social_interaction.created', () => {
      if (activeTab === 'interactions') fetchInteractions();
    });
    const unsubscribeInteractionUpdated = subscribe('social_interaction.updated', () => {
      if (activeTab === 'interactions') fetchInteractions();
    });
    const unsubscribeInteractionDeleted = subscribe('social_interaction.deleted', () => {
      if (activeTab === 'interactions') fetchInteractions();
    });

    return () => {
      unsubscribeProfileCreated();
      unsubscribeProfileUpdated();
      unsubscribeProfileDeleted();
      unsubscribeInteractionCreated();
      unsubscribeInteractionUpdated();
      unsubscribeInteractionDeleted();
    };
  }, [isConnected, subscribe, activeTab, fetchProfiles, fetchInteractions]);

  const handleCreate = () => {
    if (activeTab === 'profiles') {
      setSelectedProfile(null);
    } else {
      setSelectedInteraction(null);
    }
    setIsDialogOpen(true);
  };

  const handleEditProfile = (profile: SocialProfile) => {
    setSelectedProfile(profile);
    setIsDialogOpen(true);
  };

  const handleEditInteraction = (interaction: SocialInteraction) => {
    setSelectedInteraction(interaction);
    setIsDialogOpen(true);
  };

  const handleDelete = (type: 'profile' | 'interaction', id: string, name: string) => {
    setItemToDelete({ type, id, name });
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    try {
      if (itemToDelete.type === 'profile') {
        await socialCrmApi.deleteSocialProfile(itemToDelete.id);
      } else {
        await socialCrmApi.deleteSocialInteraction(itemToDelete.id);
      }
      toast.success(`${itemToDelete.type === 'profile' ? 'Profile' : 'Interaction'} deleted successfully`);
      setDeleteDialogOpen(false);
      setItemToDelete(null);
      if (activeTab === 'profiles') {
        fetchProfiles();
      } else {
        fetchInteractions();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || `Failed to delete ${itemToDelete.type}`);
    }
  };

  const profileColumns = [
    {
      key: 'platform',
      header: 'Platform',
      render: (row: SocialProfile) => (
        <div>
          <div className="font-medium">{row.platform}</div>
          {row.username && (
            <div className="text-sm text-muted-foreground">@{row.username}</div>
          )}
        </div>
      ),
    },
    {
      key: 'entity',
      header: 'Entity',
      render: (row: SocialProfile) => (
        <Badge variant="outline">{row.entityType}</Badge>
      ),
    },
    {
      key: 'stats',
      header: 'Stats',
      render: (row: SocialProfile) => (
        <div className="text-sm">
          {row.followers !== undefined && (
            <div>Followers: {row.followers.toLocaleString()}</div>
          )}
          {row.posts !== undefined && (
            <div>Posts: {row.posts.toLocaleString()}</div>
          )}
        </div>
      ),
    },
    {
      key: 'verified',
      header: 'Verified',
      render: (row: SocialProfile) => (
        row.isVerified ? (
          <Badge className="bg-blue-500">Verified</Badge>
        ) : (
          <Badge className="bg-gray-500">Not Verified</Badge>
        )
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: SocialProfile) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:social:update']}>
              <DropdownMenuItem onClick={() => handleEditProfile(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:social:delete']}>
              <DropdownMenuItem
                onClick={() => handleDelete('profile', row.id, row.platform)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </PermissionGuard>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const interactionColumns = [
    {
      key: 'type',
      header: 'Type',
      render: (row: SocialInteraction) => (
        <Badge variant="outline">{row.type}</Badge>
      ),
    },
    {
      key: 'content',
      header: 'Content',
      render: (row: SocialInteraction) => (
        <div className="max-w-md">
          <div className="text-sm">{row.content || '-'}</div>
          {row.url && (
            <a href={row.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:underline">
              View
            </a>
          )}
        </div>
      ),
    },
    {
      key: 'platform',
      header: 'Platform',
      render: (row: SocialInteraction) => (
        row.socialProfile ? (
          <Badge variant="outline">{row.socialProfile.platform}</Badge>
        ) : (
          <span className="text-muted-foreground">-</span>
        )
      ),
    },
    {
      key: 'sentiment',
      header: 'Sentiment',
      render: (row: SocialInteraction) => (
        row.sentiment ? (
          <Badge className={
            row.sentiment === 'positive' ? 'bg-green-500' :
            row.sentiment === 'negative' ? 'bg-red-500' :
            'bg-gray-500'
          }>
            {row.sentiment}
          </Badge>
        ) : (
          <span className="text-muted-foreground">-</span>
        )
      ),
    },
    {
      key: 'postedAt',
      header: 'Posted At',
      render: (row: SocialInteraction) => (
        <span className="text-sm text-muted-foreground">
          {new Date(row.postedAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: SocialInteraction) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <PermissionGuard requiredPermissions={['crm:social:update']}>
              <DropdownMenuItem onClick={() => handleEditInteraction(row)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={['crm:social:delete']}>
              <DropdownMenuItem
                onClick={() => handleDelete('interaction', row.id, row.type)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </PermissionGuard>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <MainLayout>
      <PermissionGuard requiredPermissions={['crm:social:view']}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Social CRM</h1>
              <p className="text-muted-foreground">Manage social profiles and interactions</p>
            </div>
            <PermissionGuard requiredPermissions={['crm:social:create']}>
              <Button onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" />
                New {activeTab === 'profiles' ? 'Profile' : 'Interaction'}
              </Button>
            </PermissionGuard>
          </div>

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'profiles' | 'interactions')}>
            <TabsList>
              <TabsTrigger value="profiles">
                <User className="h-4 w-4 mr-2" />
                Profiles
              </TabsTrigger>
              <TabsTrigger value="interactions">
                <MessageSquare className="h-4 w-4 mr-2" />
                Interactions
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profiles" className="space-y-4">
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  placeholder="Search profiles..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 max-w-sm px-3 py-2 border rounded-md"
                />
              </div>

              <DataTable
                columns={profileColumns}
                data={profiles}
                loading={loading}
                pagination={{
                  page,
                  total,
                  limit: 10,
                  totalPages: Math.ceil(total / 10),
                  onPageChange: setPage,
                }}
              />
            </TabsContent>

            <TabsContent value="interactions" className="space-y-4">
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  placeholder="Search interactions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 max-w-sm px-3 py-2 border rounded-md"
                />
              </div>

              <DataTable
                columns={interactionColumns}
                data={interactions}
                loading={loading}
                pagination={{
                  page,
                  total,
                  limit: 10,
                  totalPages: Math.ceil(total / 10),
                  onPageChange: setPage,
                }}
              />
            </TabsContent>
          </Tabs>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {activeTab === 'profiles'
                    ? (selectedProfile ? 'Edit Social Profile' : 'Create Social Profile')
                    : (selectedInteraction ? 'Edit Social Interaction' : 'Create Social Interaction')}
                </DialogTitle>
                <DialogDescription>
                  {activeTab === 'profiles'
                    ? (selectedProfile ? 'Update the social profile' : 'Create a new social profile')
                    : (selectedInteraction ? 'Update the social interaction' : 'Create a new social interaction')}
                </DialogDescription>
              </DialogHeader>
              {activeTab === 'profiles' ? (
                <SocialProfileForm
                  profile={selectedProfile}
                  onSuccess={() => {
                    setIsDialogOpen(false);
                    setSelectedProfile(null);
                    fetchProfiles();
                  }}
                  onCancel={() => {
                    setIsDialogOpen(false);
                    setSelectedProfile(null);
                  }}
                />
              ) : (
                <SocialInteractionForm
                  interaction={selectedInteraction}
                  onSuccess={() => {
                    setIsDialogOpen(false);
                    setSelectedInteraction(null);
                    fetchInteractions();
                  }}
                  onCancel={() => {
                    setIsDialogOpen(false);
                    setSelectedInteraction(null);
                  }}
                />
              )}
            </DialogContent>
          </Dialog>

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete {itemToDelete?.type === 'profile' ? 'Profile' : 'Interaction'}</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{itemToDelete?.name}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </PermissionGuard>
    </MainLayout>
  );
}

