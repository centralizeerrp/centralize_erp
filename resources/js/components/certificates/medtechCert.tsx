import React from 'react';

const DynamicCertificate = ({ data }: any) => {
    return (
        <div 
    className="relative bg-white w-[794px] h-[1123px] shadow-2xl p-[80px] overflow-hidden print:shadow-none print:w-full"
    style={{
        backgroundImage: "url('/img/your-border-image.png')", // Change to your actual filename
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center'
    }}
>
            {/* A4 Portrait Container */}
            <div className="relative bg-white w-[794px] h-[1123px] shadow-2xl p-[40px] border-[1px] border-gray-200 overflow-hidden print:shadow-none print:w-full">
                
                {/* Custom Border Frame (Inner thin line) */}
                <div className="absolute inset-4 border-[2px] border-[#2e2a5e] pointer-events-none"></div>
                <div className="absolute inset-6 border-[1px] border-[#2e2a5e] pointer-events-none"></div>

                {/* Header: Logos */}
                <div className="flex justify-between items-center px-10 pt-6 relative z-10">
                    <img src="/images/wah-logo.png" className="h-20 w-auto" alt="WAH" />
                    <img src="/images/municipality-seal.png" className="h-20 w-auto" alt="Municipality" />
                    <img src="/images/province-seal.png" className="h-20 w-auto" alt="Province" />
                </div>

                {/* Body Content */}
                <div className="text-center mt-4 relative z-10 px-12">
                    <p className="text-[#2e2a5e] font-bold text-lg mb-0">{data.control_number || 'MDW-2025-XXX-XXXX'}</p>
                    <p className="text-[#2e2a5e] uppercase text-sm tracking-widest font-bold">Award This</p>
                    
                    <h1 className="text-[#2e2a5e] text-5xl font-serif font-black mt-2 leading-tight">
                        CERTIFICATE OF COMPLETION
                    </h1>
                    <p className="italic text-[#2e2a5e] text-sm">(Certificate #{data.cert_id || '26-XXX-XXX'})</p>

                    <p className="text-[#2e2a5e] mt-4 font-bold uppercase tracking-widest text-lg">To</p>
                    
                    {/* Participant Name */}
                    <h2 className="text-4xl font-serif font-bold text-black border-b-2 border-black inline-block px-4 py-1 mt-2">
                        {data.participant_name}
                    </h2>

                    <p className="mt-4 font-bold text-[#2e2a5e]">for completing the training on</p>
                    
                    {/* Training Title */}
                    <h3 className="text-[#2e2a5e] font-black text-xl leading-snug px-10 mt-1">
                        {data.training_title}
                    </h3>
                    
                    <p className="text-sm font-bold mt-1 italic">
                        from {data.inclusive_dates} at {data.location}.
                    </p>

                    {/* Topics List - 2 Columns */}
                    <div className="mt-6 text-left text-[10px] leading-tight text-[#2e2a5e]">
                        <p className="text-center font-bold mb-3 px-10 leading-normal">
                            This certificate is awarded based on the participants' performance and attendance rating...
                        </p>
                        
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 pl-10">
                            {data.topics?.map((topic: string, index: number) => (
                                <div key={index} className="flex gap-1">
                                    <span>{index + 1}.</span>
                                    <span>{topic}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer Certification Text */}
                    <p className="mt-6 text-[11px] font-bold px-10 leading-snug">
                        This further certifies that the awardee successfully completed the required {data.hours} hours seminar and hands-on training.
                    </p>
                    
                    <p className="mt-4 text-[11px] font-bold italic">
                        This certificate is awarded this {data.date_issued} at {data.location_issued}.
                    </p>

                    <p className="text-left mt-4 font-black text-[#2e2a5e]">CPD UNITS: {data.cpd_units}</p>

                    {/* Signature Area */}
                    <div className="mt-10 flex flex-col items-center">
                        <img src="/images/signature.png" className="h-16 w-auto -mb-4 relative z-20" alt="Signature" />
                        <p className="font-black text-[#2e2a5e] uppercase border-t-2 border-[#2e2a5e] pt-1 px-8 text-lg">
                            {data.signatory_name}
                        </p>
                        <p className="text-xs font-bold leading-tight">President</p>
                        <p className="text-xs font-bold leading-tight">Wireless Access for Health</p>
                    </div>
                </div>

                {/* Bottom Corner Wave Graphic */}
                <div className="absolute bottom-0 left-0 w-full h-[150px] overflow-hidden pointer-events-none">
                    <svg viewBox="0 0 500 150" preserveAspectRatio="none" className="w-full h-full">
                        <path d="M0,150 L500,150 L500,100 C300,150 150,50 0,100 Z" fill="#2e2a5e" />
                        <path d="M0,150 L500,150 L500,120 C350,150 100,80 0,130 Z" fill="#00a0e3" opacity="0.6" />
                    </svg>
                </div>
            </div>
        </div>
    );
};

export default DynamicCertificate;