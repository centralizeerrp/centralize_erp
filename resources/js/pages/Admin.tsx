import React, { useEffect, useState } from "react";
import AppLayout from "@/layouts/app-layout";
import { User } from "@/types/auth";
import Empty from "@/components/reusable/empty";
import { EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Trash2, MoreHorizontal } from "lucide-react";
import { Link, usePage } from "@inertiajs/react";
import NotFound from "./NotFound";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { MiniBadge } from "@/components/reusable/mini-badge";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

// Example role options
const roles = ["user", "admin"];

type Props = {
  userList: User[];
};

const Admin: React.FC<Props> = ({ userList }) => {
  const [isRoleModalOpen, setRoleModalOpen] = useState(false);
  const [roleUser, setRoleUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [isDeleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [pendingRequests, setPendingRequests] = useState<User[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  // New approve/reject modal state
  const [approveModalUser, setApproveModalUser] = useState<User | null>(null);
  const [rejectModalUser, setRejectModalUser] = useState<User | null>(null);
  const [approveLoadingId, setApproveLoadingId] = useState<number | null>(null);
  const [rejectLoadingId, setRejectLoadingId] = useState<number | null>(null);

  const fetchRequests = async () => {
    try {
      const response = await axios.get("/admin/get-requests");
      setPendingRequests(response.data.requests);
    } catch (error) {
      toast.error("Error fetching registration requests.");
      console.error("Error fetching requests:", error);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Approve/Reject Handlers
  const handleApproveUser = async (user: User) => {
    setApproveLoadingId(user.id);
    try {
      await axios.post(`/admin/set-status/${user.id}/approved`);
      toast.success(`User ${user.name} approved`);
      setApproveModalUser(null);
      fetchRequests();
    } catch (error: any) {
      toast.error(`Failed to approve user ${user.name}`);
      console.error("Error approving user:", error);
    } finally {
      setApproveLoadingId(null);
    }
  };

  const handleRejectUser = async (user: User) => {
    setRejectLoadingId(user.id);
    try {
      await axios.post(`/admin/set-status/${user.id}/revoked`);
      toast.success(`User ${user.name} rejected`);
      setRejectModalUser(null);
      fetchRequests();
    } catch (error: any) {
      toast.error(`Failed to reject user ${user.name}`);
      console.error("Error rejecting user:", error);
    } finally {
      setRejectLoadingId(null);
    }
  };

  // Role & delete logic
  const handleRoleChange = () => {
    if (roleUser && selectedRole) {
      // Example: Inertia.patch(route('users.updateRole', { id: roleUser.id }), { role: selectedRole })
      toast.success(`Changed role for ${roleUser.name}`);
    }
    setRoleModalOpen(false);
  };

  const handleDelete = () => {
    if (userToDelete) {
      // Example: Inertia.delete(route('users.destroy', { id: userToDelete.id }))
      toast.success(`Deleted user ${userToDelete.name}`);
    }
    setDeleteConfirmOpen(false);
  };

  const { auth } = usePage().props as any;
  const role = auth?.user?.role;
  if (role !== "Admin") {
    return <NotFound status={404} />;
  }

  return (
    <AppLayout>
      <Toaster position="top-right" />
      {/* Approve Confirmation Modal */}
      <Dialog
        open={!!approveModalUser}
        onOpenChange={() => setApproveModalUser(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to <b>approve</b> the account request for{" "}
              <span className="font-semibold">{approveModalUser?.name}</span> (
              {approveModalUser?.email})?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2">
            <Button
              type="button"
              variant="default"
              disabled={!!approveLoadingId}
              onClick={() =>
                approveModalUser && handleApproveUser(approveModalUser)
              }
            >
              {approveLoadingId === approveModalUser?.id
                ? "Approving..."
                : "Confirm Approve"}
            </Button>
            <DialogClose asChild>
              <Button variant="outline" type="button" disabled={!!approveLoadingId}>
                Cancel
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Confirmation Modal */}
      <Dialog
        open={!!rejectModalUser}
        onOpenChange={() => setRejectModalUser(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to <b>reject</b> the account request for{" "}
              <span className="font-semibold">{rejectModalUser?.name}</span> (
              {rejectModalUser?.email})?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2">
            <Button
              type="button"
              variant="destructive"
              disabled={!!rejectLoadingId}
              onClick={() =>
                rejectModalUser && handleRejectUser(rejectModalUser)
              }
            >
              {rejectLoadingId === rejectModalUser?.id
                ? "Rejecting..."
                : "Confirm Reject"}
            </Button>
            <DialogClose asChild>
              <Button variant="outline" type="button" disabled={!!rejectLoadingId}>
                Cancel
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Requests Modal */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="min-w-[70vw]">
          <DialogHeader>
            <DialogTitle>Account Registration Requests</DialogTitle>
            <DialogDescription>
              Review and manage pending registration requests.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-auto">
            {pendingRequests.length > 0 ? (
              <Table className="w-full">
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead className="pr-4 text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingRequests.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.id}</TableCell>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell className="pr-4 text-right ">
                        <Button
                          variant={"outline"}
                          className="mr-1"
                          disabled={!!approveLoadingId || !!rejectLoadingId}
                          onClick={() => setApproveModalUser(user)}
                        >
                          Approve
                        </Button>
                        <Button
                          variant={"destructive"}
                          disabled={!!approveLoadingId || !!rejectLoadingId}
                          onClick={() => setRejectModalUser(user)}
                        >
                          Reject
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p>No pending registration requests.</p>
            )}
          </div>
          <DialogFooter className="sm:justify-start">
            <DialogClose asChild>
              <Button type="button">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="p-8">
        <h2 className="mb-2 text-2xl font-bold">Admin</h2>
        {userList.length > 0 ? (
          <Card className="w-full overflow-hidden">
            <CardHeader className="border-b border-border bg-muted/20">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-base">User Management</CardTitle>
                  <CardDescription>
                    Manage your users and their roles.
                  </CardDescription>
                </div>
                <div className="place-self-center">
                  <Button
                    onClick={() => setOpenDialog(!openDialog)}
                    variant={"outline"}
                  >
                    Requests
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="max-h-[70vh] overflow-auto px-5">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead className="pr-4 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userList.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>{user.id}</TableCell>
                        <TableCell>{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell className="pr-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => {
                                  setRoleUser(user);
                                  setSelectedRole(user.role as string);
                                  setRoleModalOpen(true);
                                }}
                              >
                                Change Role
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-500"
                                onClick={() => {
                                  setUserToDelete(user);
                                  setDeleteConfirmOpen(true);
                                }}
                              >
                                Delete
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-500">
                                Revoke Access
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        ) : (
          <></>
        )}

        {/* Change Role Modal */}
        <Dialog open={isRoleModalOpen} onOpenChange={setRoleModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Change Role for
                <span className="font-semibold">{roleUser?.name}</span>
              </DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRoleChange();
              }}
            >
              <Label htmlFor="role" className="mb-2 block">
                Role
              </Label>
              <select
                id="role"
                value={selectedRole}
                onChange={(
                  e: React.ChangeEvent<HTMLSelectElement>
                ) => setSelectedRole(e.target.value)}
                className="w-full mb-4 p-2 border rounded"
                required
              >
                <option value="" disabled>
                  Select a role
                </option>
                {roles.map((roleOption) => (
                  <option key={roleOption} value={roleOption}>
                    {roleOption.charAt(0).toUpperCase() + roleOption.slice(1)}
                  </option>
                ))}
              </select>
              <DialogFooter className="flex gap-2">
                <Button type="submit" variant="default">
                  Save
                </Button>
                <DialogClose asChild>
                  <Button variant="outline" type="button">
                    Cancel
                  </Button>
                </DialogClose>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete User Confirmation Modal */}
        <Dialog open={isDeleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete User</DialogTitle>
            </DialogHeader>
            <p>
              Are you sure you want to delete user{" "}
              <span className="font-semibold">{userToDelete?.name}</span>?
            </p>
            <DialogFooter className="flex gap-2">
              <Button variant="destructive" onClick={handleDelete}>
                Delete
              </Button>
              <DialogClose asChild>
                <Button variant="outline" type="button">
                  Cancel
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
};

export default Admin;