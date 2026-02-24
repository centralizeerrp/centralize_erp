import React from 'react'

const medTechCert = ({data,eventData}:any) => {
  return (
        <div 
    className="relative bg-tra w-[794px] h-[1123px] shadow-2xl overflow-hidden print:shadow-none print:w-full"
    style={{
        backgroundImage: "url('/images/certBorder.png')", // Change to your actual filename
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center'
    }}
>
            {/* A4 Portrait Container */}

             <div className="relative  w-[794px] h-[1123px] bg-transparent shadow-2xl p-[40px] overflow-hidden print:shadow-none print:w-full">
                
                {/* Custom Border Frame (Inner thin line) */}
            

                {/* Header: Logos */}
                <div className="relative h-40 place-self-center justify-center w-full items-center px-10 pt-6  z-10">
                    <img src="/images/wahIcon.png" className="left-35 top-0 absolute h-45 w-auto" alt="WAH" />
                    <img src="/images/tarlacProvLogo.png" className="right-50 top-0 absolute h-50 w-auto" alt="Municipality" />
                    <img src="/images/tarlacProvLogo.png" className="right-15 top-0 absolute h-50 s w-auto" alt="Province" />
                </div>

                {/* Body Content */}
                <div className="text-center relative z-10 px-12">
                    <p className="text-[#2e2a5e] font-bold text-lg mb-0">'MDW-2025-XXX-XXXX'</p>
                    <p className="text-[#2e2a5e] uppercase text-sm tracking-widest font-bold">Award This</p>
                    
                    <h1 className=" font-certificate text-[#2e2a5e] text-3xl font-serif font-black mt-2 leading-tight">
                        CERTIFICATE OF COMPLETION
                    </h1>
                    <p className="italic text-[#2e2a5e] text-sm">'26-XXX-XXX'</p>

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
                        from {data.inclusive_dates} at {data.location}.
                    </p>

                    {/* Topics List - 2 Columns */}
                    <div className="mt-6 text-left text-[10px] leading-tight text-[#2e2a5e]">
                        <p className="text-center font-bold mb-3 px-10 leading-normal">
                            This certificate is awarded based on the participants' performance and attendance rating...
                        </p>
                        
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

                    <p className="text-left bottom-30 p-2 border-2 border-black font-black text-[#2e2a5e] absolute">CPD UNITS: {data.cpd_units}</p>

                    {/* Signature Area */}
                    <div className=" flex flex-col items-center">
                                <p className="text-[11px] font-bold px-10 leading-snug">
                        This further certifies that the awardee successfully completed the required {data.hours} hours seminar and hands-on training.
                    </p>
                    
                    <p className="mt-4 mb-5 text-[11px] font-bold italic">
                        This certificate is awarded this {data.date_issued} at {data.location_issued}.
                    </p>

                    <br className='' />
                        <img src="/images/EsigV2.png" className=" absolute bottom-10 saturate-[10] h-20 scale-[1.5] w-auto z-20" alt="Signature" />
                        <p className="font-black text-[#2e2a5e] uppercase border-b-2 border-[#2e2a5e] px-8 text-md ">   
                            Oscar F. Picaso
                        </p>
                       
                        <br  className='h-2 bg-black text-black'/>
                        <p className="text-xs font-bold leading-tight">President</p>
                        <p className="text-xs font-bold leading-tight">Wireless Access for Health</p>
                    </div>
                </div>

                {/* Bottom Corner Wave Graphic */}
             
            </div>
           
        </div>
    );
}

export default medTechCert
