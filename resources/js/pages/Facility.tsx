import React from 'react'
import { Form, Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import {Input} from '@/components/ui/input';
import { useForm } from "@inertiajs/react";
import { useState } from 'react';
import { Pencil, Trash } from 'lucide-react';
import toast from 'react-hot-toast';

import { TablePagination } from '@/components/attendance/forms/table-pagination';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { usePSGC } from '@/hooks/queries/usePSGC';
import axios from 'axios';
import { ArrowUpIcon } from 'lucide-react';

const isWahCodeValid = (code:any) => {
    // Regex: Starts with WAH, followed by exactly 18 digits
    return /^WAH\d{15}$/.test(code);
};

const Facility = ({facilities}:any) => {
    
      const [region, setRegion] = React.useState<string>('');
      const [province, setProvince] = React.useState<string>('');
      const [municipality, setMunicipality] = React.useState<string>('');
        const [barangay, setBarangay] = React.useState<string>('');
        

        console.log(province);
    const { regions, provinces ,municipalities,barangays} = usePSGC({
        region: region,
        province:province,
        municipality: municipality, 
        barangay: barangay,
    });


const { data, setData, post,patch, processing, errors, reset } = useForm({
  id: null as number| null,
  facility_name: "",
  wah_code: "",
  short_code: "",
  region_code: "",
  province_code: "",
  municipality_code: "",
  barangay_code: "",
});

const [open, setOpen] =useState(false);
const [openEdit, setOpenEdit] = useState(false);

const refreshData = () => {
    router.reload({ only: ['facilities'] }); // Optional: only refresh specific props
};

const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this facility?")) {
        router.delete(`/delete-facility/${id}`, {
            // This runs if the ValidationException is thrown
            onError: (errors) => {
                if (errors.delete) {
                    toast.error(errors.delete);
                } else {
                    toast.error("An unexpected error occurred.");
                }
            },
            onSuccess: () => {
                toast.success("Facility deleted successfully!");
            },
        });
    }
}

const handleEdit = (facility: any) => {
    // Update internal dropdown states to trigger the PSGC hooks
  setRegion(facility.region_code);
  setProvince(facility.province_code);
  setMunicipality(facility.municipality_code);
  setBarangay(facility.barangay_code);

  // Fill the Inertia form
  setData({
    id: facility.id,
    facility_name: facility.facility_name,
    wah_code: facility.code,
    short_code: facility.short_code,
    region_code: facility.region_code,
    province_code: facility.province_code,
    municipality_code: facility.municipality_code,
    barangay_code: facility.barangay_code,
  });

  setOpenEdit(true);
}

function submitForm(e: React.FormEvent) {
    e.preventDefault();

    // Guard Clause
    if (!isWahCodeValid(data.wah_code)) {
        toast.error("Invalid WAH Code. Must start with 'WAH' followed by 15 digits.");
        return;
    }

    post("/create-facility", {
        onSuccess: () => {
            toast.success("Facility created successfully!");
            reset(); // Clear form
            setRegion(''); setProvince(''); setMunicipality(''); setBarangay(''); // Clear dropdowns
            setOpen(false); // Close modal
        },
        onError: () => toast.error("Please fix the errors in the form."),
    });
}
function updateForm(e: React.FormEvent) {
    e.preventDefault();

    if (!isWahCodeValid(data.wah_code)) {
        toast.error("Invalid WAH Code. Must start with 'WAH' followed by 15 digits.");
        return;
    }

    patch(`/update-facility/${data.id}`, {
        onSuccess: () => {
            toast.success("Facility updated successfully!");
            reset();
            setRegion(''); setProvince(''); setMunicipality(''); setBarangay('');
            setOpenEdit(false);
        },
        onError: () => toast.error("Failed to update facility."),
    });
}
  

  return (

    <AppLayout>
            <Head title="Facility Management" />
                
           <div className='flex flex-col p-20'>
        
                {/* CREATING FACILITY */}
                    <Dialog open={open} onOpenChange={setOpen}>
           
            <DialogContent className="sm:max-w-2xl " >
                
                <DialogHeader>
                <DialogTitle>Add Private Facilities</DialogTitle>
                <DialogDescription>
                    Add a private facility to the database.
                </DialogDescription>

              
                   

                <form onSubmit={submitForm} className='flex flex-col gap-5 mt-5' >
                    {errors.facility_name && <div className="text-red-500">{errors.facility_name}</div>}
                    <div className='gap-2 flex flex-col'> 
                        <label className='font-black' htmlFor="facility_name">Facility Name</label> 
                         <Input required type="text" placeholder="Facility Name" name='facility_name' id='facility_name' value={data.facility_name} onChange={(e) => setData("facility_name", e.target.value)} />
                        <label className='font-black' htmlFor="wah_code">18 Digit WAH Code</label>
                         <Input required id="wah_code" type="text"  maxLength={18} placeholder="WAH xxxxx-xxxxx-xxx01" name='wah_code' 
                         value={data.wah_code} onChange={(e) => setData("wah_code", e.target.value)} />
                         {data.wah_code.length > 0 && data.wah_code.length < 18 && (
  <span className="text-xs text-orange-500 italic">Must be exactly 18 characters (Current: {data.wah_code.length})</span>
)}
                         <label className='font-black' htmlFor="short_code">WAH Short Code</label>
                          <Input required maxLength={5} id="short_code" type="text" placeholder="Wxxx1" name='short_code' 
                         value={data.short_code} onChange={(e) => setData("short_code", e.target.value)} />
                         
                    </div>

                    <div className='address-wrapper flex flex-col gap-2 mt-5'>
                        <label className='font-black' htmlFor="region">Region</label>
                        <select required name="region-select" className='p-2 rounded-md border-2 border-black-500 focus:border-black-100 focus:border-2.5 transition-all duration-200' id="region" onChange={(e) => {
                            setRegion(e.target.value); 
                             setData("region_code", e.target.value); 
                             setProvince(''); 
                             setMunicipality(''); 
                             setBarangay('')}} >
                            <option defaultValue={''} disabled className="bg-black">Select Region</option>
                            {regions?.data?.map((region:RegionsType) => (
                                <option key={region.psgc_10_digit_code} value={region.psgc_10_digit_code}>
                                    {region.name}
                                </option>
                            ))}
                        </select>
                            <label className='font-black' htmlFor="province">Province</label>
                         <select required name="province-select"  className='p-2 rounded-md border-2 border-black-500' id="province" onChange={(e) =>{ 
                            setProvince(e.target.value); 
                            setData("province_code", e.target.value); 
                            setMunicipality('');
                            setBarangay('')}} >
                             <option defaultValue={''} disabled>Select Province</option>
                            {provinces?.data?.map((province:ProvinceType) => (
                                <option key={province.psgc_10_digit_code} value={province.psgc_10_digit_code}>
                                    {province.name}
                                </option>
                            ))}
                        </select>
                            <label className='font-black' htmlFor="municipality">Municipality</label>
                        <select required name="municipality-select" className='p-2 rounded-md border-2 border-black-500' id="municipality" onChange={(e) => {
                            setMunicipality(e.target.value); 
                            setData("municipality_code", e.target.value); 
                            setBarangay('')}} >
                                <option defaultValue={''} disabled>Select Municipality</option>
                              {municipalities?.data?.map((municipality:MunicipalityType) => (
                                <option key={municipality.psgc_10_digit_code} value={municipality.psgc_10_digit_code}>
                                    {municipality.name}
                                </option>
                            ))}
                        </select>
                                <label className='font-black' htmlFor="barangay">Barangay</label>
                         <select required className='p-2 rounded-md border-2 border-black-500' name="barangay-select" id="barangay" onChange={(e) => {
                            setBarangay(e.target.value); 
                            setData("barangay_code", e.target.value); 
                            }} >
                                 <option defaultValue={''} disabled>Select Barangay</option>
                              {barangays?.data?.map((barangay:BarangayType) => (
                                <option key={barangay.psgc_10_digit_code} value={barangay.psgc_10_digit_code}>
                                    {barangay.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button className='p-2 mt-4 p bg-blue-300 rounded-md text-white font-black hover:bg-white hover:text-blue-300 active:scale-90 transition-all duration-200'>Submit</button>
                        
                </form>
                </DialogHeader>
              
            </DialogContent>
            </Dialog>

            {/* EDITTING FACILITY */}

               <Dialog open={openEdit} onOpenChange={setOpenEdit}>
           
            <DialogContent className="sm:max-w-2xl " >
                
                <DialogHeader>
                <DialogTitle>Editting Private Facilities</DialogTitle>
                <DialogDescription>
                    Editting a private facility to the database.
                </DialogDescription>

              
                   

                <form onSubmit={updateForm} className='flex flex-col gap-5 mt-5'>
  <div className='gap-2 flex flex-col'>
    <label className='font-black' htmlFor="facility_name">Facility Name</label>
    <Input 
    required
      type="text" 
      value={data.facility_name} 
      onChange={(e) => setData("facility_name", e.target.value)} 
    />
    
    <label className='font-black' htmlFor="wah_code">18 Digit WAH Code</label>
    <Input 
    required
      value={data.wah_code} 
      onChange={(e) => setData("wah_code", e.target.value)} 
       maxLength={18}
    />
    {data.wah_code.length > 0 && data.wah_code.length < 18 && (
  <span className="text-xs text-orange-500 italic">Must be exactly 18 characters (Current: {data.wah_code.length})</span>
)}

    <label className='font-black' htmlFor="short_code">WAH Short Code</label>
    <Input 
    required
      value={data.short_code} 
      onChange={(e) => setData("short_code", e.target.value)} 
       maxLength={5}
    />
  </div>

  <div className='address-wrapper flex flex-col gap-2 mt-5'>
    <label className='font-black' htmlFor="region">Region</label>
    <select 
      required
      name="region-select" 
      className='p-2 rounded-md border-2 border-black-500' 
      id="region"
      value={data.region_code} // <--- Added this
      onChange={(e) => {
        setRegion(e.target.value);
        setData("region_code", e.target.value);
        setProvince('');
        setMunicipality('');
        setBarangay('');
      }}
    >
      <option value="" disabled>Select Region</option>
      {regions?.data?.map((region: RegionsType) => (
        <option key={region.psgc_10_digit_code} value={region.psgc_10_digit_code}>
          {region.name}
        </option>
      ))}
    </select>

    <label className='font-black' htmlFor="province">Province</label>
    <select 
      required
      name="province-select" 
      className='p-2 rounded-md border-2 border-black-500' 
      id="province"
      value={data.province_code} // <--- Added this
      onChange={(e) => {
        setProvince(e.target.value);
        setData("province_code", e.target.value);
        setMunicipality('');
        setBarangay('');
      }}
    >
      <option value="" disabled>Select Province</option>
      {provinces?.data?.map((province: ProvinceType) => (
        <option key={province.psgc_10_digit_code} value={province.psgc_10_digit_code}>
          {province.name}
        </option>
      ))}
    </select>

    <label className='font-black' htmlFor="municipality">Municipality</label>
    <select 
      required  
      className='p-2 rounded-md border-2 border-black-500' 
      id="municipality"
      value={data.municipality_code} // <--- Added this
      onChange={(e) => {
        setMunicipality(e.target.value);
        setData("municipality_code", e.target.value);
        setBarangay('');
      }}
    >
      <option value="" disabled>Select Municipality</option>
      {municipalities?.data?.map((muni: MunicipalityType) => (
        <option key={muni.psgc_10_digit_code} value={muni.psgc_10_digit_code}>
          {muni.name}
        </option>
      ))}
    </select>

    <label className='font-black' htmlFor="barangay">Barangay</label>
    <select 
      name="barangay-select" 
      className='p-2 rounded-md border-2 border-black-500' 
      id="barangay"
      value={data.barangay_code} // <--- Added this
      onChange={(e) => setData("barangay_code", e.target.value)}
    >
      <option value="" disabled>Select Barangay</option>
      {barangays?.data?.map((brgy: BarangayType) => (
        <option key={brgy.psgc_10_digit_code} value={brgy.psgc_10_digit_code}>
          {brgy.name}
        </option>
      ))}
    </select>
  </div>

  <button 
    disabled={processing} 
    className='p-2 mt-4 bg-blue-300 rounded-md text-white font-black'
  >
    {processing ? "Updating..." : "Update Facility"}
  </button>
</form>
                </DialogHeader>
              
            </DialogContent>
            </Dialog>

            <h1 className='text-2xl font-black'>Facility Management</h1>

             <Button onClick={()=>setOpen(!open)} size="lg" className='min-w-3rem place-self-end'>Add Facility</Button>


<Card className="w-full mt-5">
      

      <CardContent>
         <Table className="w-[70%] place-self-center">
               

                <TableHeader>
                    <TableRow>
                        <TableHead>Facility</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Short Code</TableHead>
                        <TableHead>Region</TableHead>
                        <TableHead>Province</TableHead>
                        <TableHead>Municipality</TableHead>
                        <TableHead>Barangay</TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {facilities?.data?.map((facility: any) => (
                        <TableRow key={facility.id}>
                            <TableCell className="font-medium">
                                {facility.facility_name}
                            </TableCell>
                            <TableCell>{facility.code}</TableCell>
                            <TableCell>{facility.short_code}</TableCell>
                            <TableCell>{facility.region.name}</TableCell>
                             <TableCell>{facility.province.name}</TableCell>
                            <TableCell>{facility.municipality.name}</TableCell>
                            <TableCell>{facility.barangay.name}</TableCell>
                            

                            <TableCell className='flex gap-2'>
                                <Button onClick={()=>handleEdit(facility)} variant="outline" size="icon" className="rounded-full">
                                            <Pencil />
                                        </Button>
                                        <Button variant="destructive" onClick={() => handleDelete(facility.id)}> <Trash /></Button></TableCell>          
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
      </CardContent>
</Card>
          

               <TablePagination links={facilities.links}></TablePagination>

                </div>
        </AppLayout>
    
  )
}

export default Facility


