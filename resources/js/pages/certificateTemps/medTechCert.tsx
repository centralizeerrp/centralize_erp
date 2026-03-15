import React, { useMemo, useRef, useState } from "react";
import axios from "axios";
import { pdf } from "@react-pdf/renderer";
import { MedTechCertPdfDocument } from "./MedTechCert.pdf"; // adjust path if needed
import { Certificate } from "crypto";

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
  isCompleted,
  fac_id,
  participantHoursAttended,
  selectedTopics,
  accreditationCode,
  includeWAHSignatories,
  logo,
}: any) => {
  const certificateRef = useRef<HTMLDivElement | null>(null);
console.log({ participantHoursAttended });
  const [downloading, setDownloading] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);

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

  // Build the react-pdf doc from the SAME props
  const buildPdfDoc = () => (
    <MedTechCertPdfDocument
      data={data}
      eventData={eventData}
      region={region}
      province={province}
      municipality={municipality}
      barangay={barangay}
      isCPD={!!isCPD}
      cpdCode={cpdCode}
      isCompleted={isCompleted}
      totalHours={totalHours}
      participantHoursAttended={participantHoursAttended}
      fac_id={fac_id}
      selectedTopics={selectedTopics ?? []}
      accreditationCode={accreditationCode}
      includeWAHSignatories={!!includeWAHSignatories}
      logo={logo}
      assetBaseUrl={window.location.origin}
    />
  );

  const handleDownloadPdf = async () => {
    try {
      setDownloading(true);
      const blob = await pdf(buildPdfDoc()).toBlob();
      const filename = `Certificate-26-${fac_id}-${data.last_name}.pdf`;
      await downloadBlob(blob, filename);
    } catch (e) {
      console.error("PDF download failed:", e);
    } finally {
      setDownloading(false);
    }
  };

  // NEW: email the same client-generated PDF as an upload (no Browsershot)
  const handleEmailPdf = async () => {
    try {
      setSendingEmail(true);

      const blob = await pdf(buildPdfDoc()).toBlob();
      const filename = `Certificate-26-${fac_id}-${data.last_name}.pdf`;

      const form = new FormData();
      form.append("participant_id", String(data.id));
      form.append("event_id", String(eventData.id));
      form.append(
        "certificate_pdf",
        new File([blob], filename, { type: "application/pdf" })
      );

      // Optional metadata (if you want server logging / validation)
      form.append("cpd", String(!!isCPD));
      form.append("cpd_code", cpdCode ?? "");
      form.append("accred_code", accreditationCode ?? "");
      form.append("include_wah_signatories", String(!!includeWAHSignatories));
      form.append("topics", JSON.stringify(selectedTopics ?? []));

      const res = await axios.post("/certificates/email-upload", form, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 120000,
      });

      alert(res.data?.message ?? "Email sent successfully.");
    } catch (e: any) {
      console.error("Email send failed:", e?.response?.data ?? e);
      alert(e?.response?.data?.message ?? "Email failed (server error).");
    } finally {
      setSendingEmail(false);
    }
  };

  // Optional: keep server-side download URL too (fallback)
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

  const topics = selectedTopics ?? [];
  const useTwoColumns = topics.length > 18;
  const leftTopics = useTwoColumns
    ? topics.slice(0, Math.ceil(topics.length / 2))
    : topics;
  const rightTopics = useTwoColumns
    ? topics.slice(Math.ceil(topics.length / 2))
    : [];

  return (
    <div className="print:p-0 w-full flex flex-col p-10">
      {/* Buttons */}
      <div className="print:hidden inline-flex place-self-center gap-3">
        {/* Client-side react-pdf download */}
        <button
          onClick={handleDownloadPdf}
          disabled={downloading || sendingEmail}
          className="inline-flex place-self-center items-center gap-2 px-6 py-3 bg-[#2e2a5e] hover:bg-[#3f3a7d] disabled:opacity-60 text-white font-bold rounded-lg shadow-lg transition-all transform active:scale-95 group"
          type="button"
        >
          <span>{downloading ? "Preparing PDF..." : "Download As PDF"}</span>
        </button>

        {/* Client-side PDF -> upload -> email */}
        <button
          onClick={handleEmailPdf}
          disabled={sendingEmail || downloading}
          className="inline-flex place-self-center items-center gap-2 px-6 py-3 bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-bold rounded-lg shadow-lg transition-all transform active:scale-95 group"
          type="button"
        >
          <span>{sendingEmail ? "Sending..." : "Email PDF"}</span>
        </button>
      </div>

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
              className="h-32 w-32 object-contain rounded-full"
              alt="WAH"
            />

            <img
              src={`/storage/${logo}`}
              className={`${logo ? "" : "hidden"} h-30 w-30 object-contain rounded-full`}
              alt="Municipality"
            />

            <img
              src="/images/tarlacProvLogo.png"
              className="h-30 w-30 object-contain rounded-full"
              alt="Province"
            />
          </div>

          <div className="text-center relative z-10 px-12">
            <p className={isCPD?`text-[#2e2a5e] font-bold text-lg mb-0`: `hidden`}>
              {accreditationCode ?? ""}
            </p>

            <p className="text-[#2e2a5e] uppercase text-sm tracking-widest font-bold">
              Award This
            </p>

            <h1 className="font-certificate text-[#2e2a5e] text-3xl font-serif font-black leading-tight">
              CERTIFICATE OF {isCompleted ? "COMPLETION" : "PARTICIPATION"}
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

            <div className="text-left text-[10px] leading-tight text-[#2e2a5e]">
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 pl-10 text-black">
                <p className="w-130 text-center text-md font-extrabold">
                  This certificate is awarded based on the participants’
                  performance and attendance rating for the duration of the 
                  {" "+ eventData.type}. For this {isCompleted?"Certificate of Completion":"Certificate of Participation"}, the awardee
                  satisfactorily completed all the requirements for the
                  following EHR topics:
                </p>
              </div>
            </div>

            {/* TOPICS (UPDATED): 1 col up to 18; 2 cols when > 18 */}
            {useTwoColumns ? (
              <div className="mt-2 grid grid-cols-2 gap-x-6 px-10">
                <ol className="text-[12px] text-left list-decimal text-[#44007B] font-black">
                  {leftTopics.map((topic: string, idx: number) => (
                    <li key={`L-${idx}`}>{topic}</li>
                  ))}
                </ol>

                <ol
                  className="text-[12px] text-left list-decimal text-[#44007B] font-black"
                  start={leftTopics.length + 1}
                >
                  {rightTopics.map((topic: string, idx: number) => (
                    <li key={`R-${idx}`}>{topic}</li>
                  ))}
                </ol>
              </div>
            ) : (
              <ol className="mt-2 text-[12px] text-left place-self-center list-decimal text-[#44007B] font-black px-10">
                {topics.map((topic: string, index: number) => (
                  <li key={index}>{topic}</li>
                ))}
              </ol>
            )}

            <div className="flex flex-col items-center">
              {isCompleted?( <p className="text-[11px] font-bold px-10 leading-snug">
                  This further certifies that the awardee successfully completed
                  the required ({totalHours} hours) seminar and hands-on training.
                </p>):(<p className="text-[11px] font-bold px-10 leading-snug">
                 This further certifies that the awardees successfully participated in ({participantHoursAttended} hours) of the {eventData.type=="Cluster"?"Cluster Assembly":eventData.type} and hands-on training on the modules outlined above.
                </p>)}
               
             
                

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
                className={`mt-5 flex w-full px-14 ${
                  includeWAHSignatories ? "justify-between" : "justify-center"
                }`}
              >
                <div className="flex flex-col items-center relative w-[250px]">
                  <img
                    src="/images/EsigV2.png"
                    className={`${
                      eventData.leader ? "hidden" : ""
                    } absolute -top-12 saturate-[10] h-20 scale-[1.3] w-auto z-20`}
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

      {/* Optional fallback link */}
      <a className="print:hidden text-center mt-4 underline" href={serverDownloadUrl}>
        Fallback server download
      </a>
    </div>
  );
};

export default MedTechCert;