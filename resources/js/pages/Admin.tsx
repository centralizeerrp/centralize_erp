import React, { useEffect, useState } from "react";
import AppLayout from "@/layouts/app-layout";
import { User } from "@/types/auth";
import {Building2, ShieldPlus} from "lucide-react";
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
import { MoreHorizontal } from "lucide-react";
import { Head, usePage } from "@inertiajs/react";
import NotFound from "./NotFound";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

import { Empty, EmptyDescription, EmptyHeader } from '../../js/components/ui/empty';
import Lottie from 'lottie-react';
import errorAnimation from '../../lottie/NoResult.json';

const roles = ["Staff", "Admin"]; // static roles list

type Props = {
  userList: User[];
};

const Admin: React.FC<Props> = ({ userList }) => {
  const [userListState, setUserListState] = useState<User[]>(userList);
  const [isRoleModalOpen, setRoleModalOpen] = useState(false);
  const [roleUser, setRoleUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [isDeleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [pendingRequests, setPendingRequests] = useState<User[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [dropDownButtonPressed, setDropDownButtonPressed] = useState(false);

  // <<<< MODAL STATE FOR REVOKE ACCESS >>>>
  const [userToRevoke, setUserToRevoke] = useState<User | null>(null);
  const [revokeLoading, setRevokeLoading] = useState(false);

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

  const fetchUserList = async () => {
    try {
      const response = await axios.get("/admin/get-user-list");
      setUserListState(response.data.userList);
    }
    catch (error) {
      toast.error("Error fetching user list.");
      console.error("Error fetching user list:", error);
    }
  }

  useEffect(() => {
    fetchRequests();
    fetchUserList();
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
      fetchUserList();
      setApproveLoadingId(null);
    }
  };

  const handleRejectUser = async (user: User) => {
    setRejectLoadingId(user.id);
    try {
      await axios.post(`/admin/set-status/${user.id}/Rejected`);
      toast.success(`User ${user.name} rejected`);
      setRejectModalUser(null);
      fetchRequests();
    } catch (error: any) {
      toast.error(`Failed to reject user ${user.name}`);
      console.error("Error rejecting user:", error);
    } finally {
      fetchUserList();
      setRejectLoadingId(null);
    }
  };

  // Role & delete logic
  const handleRoleChange = async (userId: any, role: string, roleUser: User) => {
    try {
      setDropDownButtonPressed(true);
      await axios.post(`/admin/set-role/${userId}/${role}`);
      fetchUserList();
      toast.success(`Changed role for ${roleUser.name} to ${role}`);
      setDropDownButtonPressed(false);
    }
    catch (error) {
      toast.error(`Failed to change role for ${roleUser.name}`);
      console.error("Error changing role:", error);
      setDropDownButtonPressed(false);
    }
    setRoleModalOpen(false);
  };



  // <<<< HANDLE REVOKE ACCESS logic with MODAL >>>>
  const handleRevokeAccess = async () => {
    if (!userToRevoke) return;
    setRevokeLoading(true);
    try {
      await axios.post(`/admin/revoke-access/${userToRevoke.id}`);
      await fetchUserList();
      await fetchRequests();
      toast.success(`Access revoked for ${userToRevoke.name}`);
    } catch (error) {
      toast.error(`Failed to revoke access`);
      console.error("Error revoking access:", error);
    }
    setRevokeLoading(false);
    setUserToRevoke(null);
  };


  const { auth } = usePage().props as any;
  const role = auth?.user?.role;
  if (role !== "Admin") {
    return <NotFound status={404} />;
  }

  return (
    <AppLayout>
    <Head>
      <title>Admin Dashboard</title>
    </Head>


      {/* Revoke Access Confirmation Modal */}
      <Dialog open={!!userToRevoke} onOpenChange={() => setUserToRevoke(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revoke Access</DialogTitle>
            <DialogDescription>
              Are you <b>sure</b> you want to revoke system access for{" "}
              <span className="font-semibold">{userToRevoke?.name}</span> (
              {userToRevoke?.email})? <br />
              This user will not be able to sign in until re-approved.
              <br />
              <span className="text-red-500 font-semibold">This action cannot be easily undone.</span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2">
            <Button
              type="button"
              variant="destructive"
              disabled={revokeLoading}
              onClick={handleRevokeAccess}
            >
              {revokeLoading ? "Revoking..." : "Confirm Revoke"}
            </Button>
            <DialogClose asChild>
              <Button variant="outline" type="button" disabled={revokeLoading}>
                Cancel
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
               <Empty className="py-12 w-full">
                    <Lottie
                        loop
                        className="h-auto w-40"
                        animationData={errorAnimation}
                    />
                    <EmptyHeader>
                        <EmptyDescription>
                            No results have been found.
                        </EmptyDescription>
                    </EmptyHeader>
                </Empty>
            )}
          </div>
          <DialogFooter className="sm:justify-start">
            <DialogClose asChild>
              <Button type="button">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="p-8 space-y-1">
<CardHeader className="space-y-1">
  <div className="flex flex-col md:flex-row w-full justify-between items-start md:items-center gap-4">
    {/* Left section: Icon, Title, Description */}
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <ShieldPlus className="h-6 w-6 text-primary flex-shrink-0" />
        <Label className="text-2xl font-black md:text-3xl truncate">
          Admin Dashboard
        </Label>
      </div>
      <CardDescription className="mt-1">
        Manage your users and their roles.
      </CardDescription>
    </div>
    {/* Right section: Button w/Notification Badge */}
    <div className="relative inline-block">
      <Button
        onClick={() => setOpenDialog(!openDialog)}
        className="w-full md:w-auto" // Button stretches on mobile
      >
       Requests
      </Button>
      {/* Notification Badge */}

      {
        pendingRequests.length > 0 && (
             <span
        className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full text-xs font-bold px-2 py-0.5 min-w-[1.5em] text-center pointer-events-none"
        style={{ lineHeight: 1 }}
      >
        {pendingRequests.length}
      </span>
        )
      }
   
    </div>
  </div>
</CardHeader>
       
        <Card className="w-full overflow-hidden">
    
    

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

            {userListState.length > 0 ?     <TableBody>
                  {userListState.map((user) => (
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
                              disabled={dropDownButtonPressed}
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
                              disabled={dropDownButtonPressed}
                              onClick={() => setUserToRevoke(user)}
                            >
                              Revoke Access
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody> : (
              <></>
            )}
            
               
                

              </Table>

               {userListState.length === 0 && (
                  <Empty className="py-12 w-full">
                    <Lottie
                        loop
                        className="h-auto w-40"
                        animationData={errorAnimation}
                    />
                    <EmptyHeader>
                        <EmptyDescription>
                            No results have been found.
                        </EmptyDescription>
                    </EmptyHeader>
                </Empty>
               )}
                 
            </div>
          </CardContent>
        </Card>

        {/* Change Role Modal */}
        <Dialog open={isRoleModalOpen} onOpenChange={setRoleModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Change Role for{" "}
                <span className="font-semibold">{roleUser?.name}</span>
              </DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRoleChange(roleUser?.id, selectedRole, roleUser as User);
              }}
            >
              <Label htmlFor="role" className="mb-2 block">
                Role
              </Label>
           <select
  id="role"
  value={selectedRole}
  onChange={e => setSelectedRole(e.target.value)}
  className="
    w-full mb-4 p-2 rounded border
    bg-[var(--color-background)]
    text-[var(--color-foreground)]
    dark:bg-[var(--color-background)]
    dark:text-[var(--color-foreground)]
    focus:ring focus:ring-primary-500
    transition-all
  "
  style={{
    background: "var(--color-background)",
    color: "var(--color-foreground)",
    borderColor: "var(--color-border)",
  }}
  required
>
  <option value="" disabled>
    Select a role
  </option>
  {roles.map(roleOption => (
    <option
      key={roleOption}
      value={roleOption}
      style={{      
        background: "var(--color-background)",
      }}
    >
      {roleOption}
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
      
      </div>
    </AppLayout>
  );
};

export default Admin;