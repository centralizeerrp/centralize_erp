import React from 'react';
import { useEffect, useState } from 'react';

const medTechCert = ({data,eventData,region,province,municipality,barangay,isCPD,cpdCode}:any) => {

    const startDate = new Date(eventData.start_at);
const endDate = new Date(eventData.end_at);

const [isDesignated, setIsDesignated] = useState(false);

// Check if month and year are identical
const isSameMonth = startDate.getMonth() === endDate.getMonth() && 
                    startDate.getFullYear() === endDate.getFullYear();
const participantDesignation = data.designation;

    if(participantDesignation === 'Midwife' || participantDesignation === 'Nurse' || participantDesignation === 'Medical Technologist'){ 
        setIsDesignated(true);
    }
console.log(participantDesignation);



  return (
       <div 
    className="relative bg-transparent w-[8.5in] h-[13in] shadow-2xl overflow-hidden print:shadow-none print:w-[8.5in] print:h-[13in]"
    style={{
        backgroundImage: "url('/images/certBorder.png')",
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        WebkitPrintColorAdjust: 'exact', // For Chrome/Safari
        printColorAdjust: 'exact'        // Standard
    }}
>        {/* A4 Portrait Container */}

             <div className="relative  w-[8.5in] h-[13in]  bg-transparent shadow-2xl p-[40px] overflow-hidden print:shadow-none print:w-full">
                
                {/* Custom Border Frame (Inner thin line) */}
            

                    <div className="flex w-full items-center justify-center gap-4 px-10 pt-6 z-10">
    {/* Left Logo */}
    <img 
        src="/images/wahIcon.png" 
        className="h-32 w-32 object-contain" 
        alt="WAH" 
    />

    {/* Center Logo - Slightly larger for emphasis */}
    <img 
        src={`/storage/${eventData.logo}`} 
        className={`${eventData.logo ? '' : 'hidden'} h-40 w-40 object-contain`} 
        alt="Municipality" 
    />

    {/* Right Logo */}
    <img 
        src="/images/tarlacProvLogo.png" 
        className="h-32 w-32 object-contain" 
        alt="Province" 
    />
</div>

                {/* Body Content */}
                <div className="text-center relative z-10 px-12">
                    {isDesignated && ( <p className="text-[#2e2a5e] font-bold text-lg mb-0">'MDW-2025-XXX-XXXX'</p>)}
                   
                    <p className="text-[#2e2a5e] uppercase text-sm tracking-widest font-bold">Award This</p>
                    
                    <h1 className=" font-certificate text-[#2e2a5e] text-3xl font-serif font-black mt-2 leading-tight">
                        CERTIFICATE OF COMPLETION
                    </h1>
                    <p className="italic text-[#2e2a5e] text-sm">(Certificate #26-XXX-XXX)</p>

                    <p className="text-[#2e2a5e] mt-4 font-bold uppercase tracking-widest text-lg">To</p>
                    
                    {/* Participant Name */}
                    <h2 className="text-4xl font-serif font-bold text-black border-b-2 border-black inline-block px-4 py-1 mt-2">
                        {data.first_name} {data.middle_initial + "." || ''} {data.last_name}
                    </h2>

                    <p className="mt-4 font-bold text-[#2e2a5e]">for completing the training on</p>
                    
                    {/* Training Title */}
                    <h3 className="text-[#2e2a5e] font-black text-xl leading-snug px-10 mt-1">
                        {eventData.name}
                    </h3>
                    
                   <p className="text-sm font-bold mt-1 italic">
                        from {isSameMonth ? (
                            // SAME MONTH RENDER: "February 20-25, 2026"
                            <>
                                {startDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                                -  
                                {endDate.toLocaleDateString('en-US', { day: 'numeric' })}
                                , 
                                {endDate.toLocaleDateString('en-US', { year: 'numeric' })}
                            </>
                        ) : (
                            // DIFFERENT MONTH RENDER: "February 25-March 02, 2026"
                            <>
                                {startDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} &nbsp;
                                -  &nbsp;
                                {endDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                            </>
                        )} 
                         &nbsp; at  &nbsp; {eventData.facility}, {barangay}, {municipality}, {province}.
                    </p>

                    {/* Topics List - 2 Columns */}
                    <div className="mt-6 text-left text-[10px] leading-tight text-[#2e2a5e]">
                       
                        
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 pl-10 text-black">
                            <p className='w-130 text-center text-md font-extrabold'>This certificate is awarded based on the participants’ performance and attendance rating for the duration of the training. For this Certificate of Completion, the awardee satisfactorily completed all the requirements for the following EHR topics:</p>
                        </div>
                    </div>

                  
            

                    <ol className='text-[12px] text-left place-self-center list-decimal text-[#44007B] font-black'>
  <li>User Accounts Management</li>
  <li>Patient Information Recording and Management</li>
  <li>Medical Consultation Recording and Management</li>
  <li>Laboratory and Diagnostics Services Management</li>
  <li>Philippine PEN Risk Assessment Management</li>
  <li>DOH's Maternal Care Program</li>
  <li>DOH's Child Care Program</li>
  <li>DOH's Family Planning Program</li>
  <li>DOH's TB DOTS Program</li>
  <li>DOH's Animal Bite Program</li>
  <li>DOH's Dental Care Program</li>
  <li>DOH's Environmental and Sanitation Program</li>
  <li>Adolescent Sexual and Reproductive Health Module</li>
  <li>Mental Health Module</li>
  <li>Electronic Inter-facility Referral Module</li>
  <li>Death Record Module</li>
  <li>PhilHealth e-Claims and Konsulta Orientation</li>
  <li>Health Reports Generation and Data Analytics</li>
</ol>
                        {isCPD && (
                                                <p className="text-left bottom-10 p-2 border-2 border-black font-black text-[#2e2a5e] absolute">CPD UNITS: {cpdCode}</p>

                        )}

                    {/* Signature Area */}
                    <div className=" flex flex-col items-center">
                                <p className="text-[11px] font-bold px-10 leading-snug">
                        This further certifies that the awardee successfully completed the required ({data.hours} hours) seminar and hands-on training.
                    </p>
                    
                    <p className="mt-4 mb-5 text-[11px] font-bold italic">
                        This certificate is awarded this {eventData.start_at} at {data.location_issued}.
                    </p>

                    <br className='' />
                        <img src="/images/EsigV2.png" className={`${eventData.leader ? 'hidden' : ''} absolute bottom-5 saturate-[10] h-20 scale-[1.5] w-auto z-20`} alt="Signature" />
                        <p className="font-black text-[#2e2a5e] uppercase border-b-2 border-[#2e2a5e] px-8 text-md ">   
                            {eventData.leader??'Oscar F. Picaso'}
                        </p>
                       
               
                        <p className="text-xs font-bold leading-tight">{eventData.position??'President'}</p>
                        <p className="text-xs font-bold leading-tight">{eventData.position?'':'Wireless Access for Health'}</p>
                    </div>
                </div>

                {/* Bottom Corner Wave Graphic */}
             
            </div>
           
        </div>
    );
}

export default medTechCert
