import React, { useMemo, useRef, useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { MedTechCertPdfDocument } from "./MedTechCert.pdf"; // adjust path if needed

async function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const MedTechCert = ({
  data,
  eventData,
  region,
  province,
  municipality,
  barangay,
  isCPD,
  cpdCode,
  totalHours,
  fac_id,
  selectedTopics,
  accreditationCode,
  includeWAHSignatories,
}: any) => {
  const certificateRef = useRef<HTMLDivElement | null>(null);
  const [downloading, setDownloading] = useState(false);

  const startDate = new Date(eventData.start_at);
  const endDate = new Date(eventData.end_at);

  // Check if month and year are identical
  const isSameMonth =
    startDate.getMonth() === endDate.getMonth() &&
    startDate.getFullYear() === endDate.getFullYear();

  const day = endDate.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";

  // Same logic style as Certificates.tsx: create the react-pdf doc from the SAME props
  const handleDownloadPdf = async () => {
    try {
      setDownloading(true);

      const doc = (
        <MedTechCertPdfDocument
          data={data}
          eventData={eventData}
          region={region}
          province={province}
          municipality={municipality}
          barangay={barangay}
          isCPD={!!isCPD}
          cpdCode={cpdCode}
          totalHours={totalHours}
          fac_id={fac_id}
          selectedTopics={selectedTopics ?? []}
          accreditationCode={accreditationCode}
          includeWAHSignatories={!!includeWAHSignatories}
          assetBaseUrl={window.location.origin}
        />
      );

      const blob = await pdf(doc).toBlob();
      const filename = `Certificate-26-${fac_id}-${data.last_name}.pdf`;

      await downloadBlob(blob, filename);
    } catch (e) {
      console.error("PDF download failed:", e);
    } finally {
      setDownloading(false);
    }
  };    

  // Optional: keep server-side download URL too (if you still want it as fallback)
  const serverDownloadUrl = useMemo(() => {
    const topicsParam = encodeURIComponent(JSON.stringify(selectedTopics ?? []));
    const params = new URLSearchParams();
    params.set("download", "true");
    params.set("cpd", String(!!isCPD));
    params.set("cpd_code", cpdCode ?? "");
    params.set("topics", topicsParam);
    params.set("accred_code", accreditationCode ?? "");
    if (includeWAHSignatories) params.set("include_wah_signatories", "true");
    return `/certificates/${data.id}/${eventData.id}?${params.toString()}`;
  }, [
    selectedTopics,
    isCPD,
    cpdCode,
    accreditationCode,
    includeWAHSignatories,
    data?.id,
    eventData?.id,
  ]);

  return (
    <div className="print:p-0 w-full flex flex-col p-10">
      {/* Client-side react-pdf download */}
      <button
        onClick={handleDownloadPdf}
        disabled={downloading}
        className="print:hidden inline-flex place-self-center items-center gap-2 px-6 py-3 bg-[#2e2a5e] hover:bg-[#3f3a7d] disabled:opacity-60 text-white font-bold rounded-lg shadow-lg transition-all transform active:scale-95 group"
        type="button"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5 text-blue-300 group-hover:text-white transition-colors"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
          />
        </svg>

        <span>{downloading ? "Preparing PDF..." : "Download As PDF"}</span>
      </button>

      {/* OPTIONAL fallback button (server-side Browsershot) */}
      {/* 
      <button
        onClick={() => (window.location.href = serverDownloadUrl)}
        className="print:hidden inline-flex mt-2 place-self-center items-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-800 text-white font-bold rounded-lg shadow-lg"
        type="button"
      >
        Download via Server (Browsershot)
      </button>
      */}

      <div
        ref={certificateRef}
        className="relative bg-transparent pt-0 place-self-center w-[8.27in] h-[11.69in] shadow-2xl overflow-hidden print:shadow-none print:w-[8.27in] print:h-[11.68in]"
        style={{
          backgroundImage: "url('/images/certBorder.png')",
          backgroundSize: "100% 100%",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          WebkitPrintColorAdjust: "exact",
          printColorAdjust: "exact",
        }}
      >
        <div className="relative w-[8.5in] h-[13in] bg-transparent shadow-2xl p-[40px] pt-0 overflow-hidden print:shadow-none print:w-full">
          <div className="flex w-full items-center justify-center gap-4 px-10 pt-6 z-10">
            <img
              src="/images/wahIcon.png"
              className="h-32 w-32 object-contain"
              alt="WAH"
            />

            <img
              src={`/storage/${eventData.logo}`}
              className={`${eventData.logo ? "" : "hidden"} h-40 w-40 object-contain`}
              alt="Municipality"
            />

            <img
              src="/images/tarlacProvLogo.png"
              className="h-55 w-55 object-contain"
              alt="Province"
            />
          </div>

          <div className="text-center relative z-10 px-12">
            <p className="text-[#2e2a5e] font-bold text-lg mb-0">
              {accreditationCode ?? ""}
            </p>

            <p className="text-[#2e2a5e] uppercase text-sm tracking-widest font-bold">
              Award This
            </p>

            <h1 className="font-certificate text-[#2e2a5e] text-3xl font-serif font-black    leading-tight">
              CERTIFICATE OF COMPLETION
            </h1>

            <p className="italic text-[#2e2a5e] text-sm">
              (Certificate #26-{fac_id}-{data.id})
            </p>

            <p className="text-[#2e2a5e] mt-4 font-bold uppercase tracking-widest text-lg">
              To
            </p>

            <h2 className="text-4xl font-serif font-bold text-black border-b-2 border-black inline-block px-4 py-1 mt-2">
              {data.first_name}{" "}
              {data.middle_initial ? `${data.middle_initial}.` : ""}{" "}
              {data.last_name}
            </h2>

            <p className="mt-4 font-bold text-[#2e2a5e]">
              for completing the {eventData.type} on
            </p>

            <h3 className="text-[#2e2a5e] font-black text-xl leading-snug px-10 mt-1">
              {eventData.name}
            </h3>

            <p className="text-sm font-bold mt-1 italic">
              from{" "}
              {isSameMonth ? (
                <>
                  {startDate.toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                  })}
                  -{endDate.toLocaleDateString("en-US", { day: "numeric" })},{" "}
                  {endDate.toLocaleDateString("en-US", { year: "numeric" })}
                </>
              ) : (
                <>
                  {startDate.toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                  })}{" "}
                  &nbsp;-&nbsp;{" "}
                  {endDate.toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </>
              )}{" "}
              &nbsp; at &nbsp; {eventData.facility}, {barangay}, {municipality},{" "}
              {province}.
            </p>

            <div className=" text-left text-[10px] leading-tight text-[#2e2a5e]">
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 pl-10 text-black">
                <p className="w-130 text-center text-md font-extrabold">
                  This certificate is awarded based on the participants’
                  performance and attendance rating for the duration of the
                  training. For this Certificate of Completion, the awardee
                  satisfactorily completed all the requirements for the
                  following EHR topics:
                </p>
              </div>
            </div>

            <ol className="text-[12px] text-left place-self-center list-decimal text-[#44007B] font-black">
              {(selectedTopics ?? []).map((topic: string, index: number) => (
                <li key={index}>{topic}</li>
              ))}
            </ol>

           

            <div className="flex flex-col items-center">
              <p className="text-[11px] font-bold px-10 leading-snug">
                This further certifies that the awardee successfully completed
                the required ({totalHours} hours) seminar and hands-on training.
              </p>

              <p className="mt-4 mb-5 text-[11px] font-bold italic">
                This certificate is awarded this {day}
                {suffix} day of{" "}
                {endDate.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}{" "}
                at {municipality}, {province}.
              </p>

              <div
                className={`mt-5 flex w-full px-14 ${includeWAHSignatories ? "justify-between" : "justify-center"}`}
              >
                <div className="flex flex-col items-center relative w-[250px]">
                  <img
                    src="/images/EsigV2.png"
                    className={`${eventData.leader ? "hidden" : ""} absolute -top-12 saturate-[10] h-20 scale-[1.3] w-auto z-20`}
                    alt="Signature"
                  />
                  <p className="w-full font-black text-[#2e2a5e] uppercase border-b-2 border-[#2e2a5e] text-md whitespace-nowrap text-center pb-1">
                    {eventData.leader ?? "Oscar F. Picaso"}
                  </p>

                  <p className="mt-1 text-[10px] font-bold leading-tight text-center uppercase">
                    {eventData.position ?? "President"}
                  </p>

                  {!eventData.position && (
                    <img
                      src="/images/EsigV2.png"
                      alt=""
                      className="absolute bottom-7 h-12 scale-[3.0]"
                    />
                  )}

                  {!eventData.position && (
                    <p className="text-[10px] font-bold leading-tight text-center">
                      Wireless Access for Health
                    </p>
                  )}
                </div>

                {includeWAHSignatories && (
                  <div className="flex flex-col items-center relative w-[250px]">
                    <p className="w-full font-black text-[#2e2a5e] uppercase border-b-2 border-[#2e2a5e] text-md whitespace-nowrap text-center pb-1">
                      Oscar F. Picaso
                    </p>
                    <p className="mt-1 text-[10px] font-bold leading-tight text-center uppercase">
                      President
                    </p>
                    <img
                      src="/images/EsigV2.png"
                      alt=""
                      className="absolute bottom-7 h-12 scale-[2]"
                    />
                    <p className="text-[10px] font-bold leading-tight text-center">
                      Wireless Access for Health
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
           {isCPD && (
              <p className="text-left bottom-60 p-2 border-2 border-black font-black text-[#2e2a5e] absolute">
                CPD UNITS: {cpdCode}
              </p>
            )}
        </div>
      </div>
    </div>
  );
};

export default MedTechCert;