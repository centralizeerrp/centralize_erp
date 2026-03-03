import React from "react";
import { Document, Page, View, Text, Image, StyleSheet } from "@react-pdf/renderer";

type Props = {
  data: any;
  eventData: any;

  region?: string;
  province: string;
  municipality: string;
  barangay: string;

  isCPD: boolean;
  cpdCode?: string;
  totalHours: number | string;
  fac_id: string | number;
  selectedTopics: string[];
  accreditationCode?: string;
  includeWAHSignatories: boolean;

  // NEW: logo passed from controller (e.g. Event.logo or Cluster.cluster_logo)
  logo?: string | null;

  assetBaseUrl?: string;
};

const PAGE_W = 8.5 * 72; // 612
const PAGE_H = 13 * 72; // 936 (Legal)
const PADDING = 40;

const styles = StyleSheet.create({
  page: {
    width: PAGE_W,
    height: PAGE_H,
    position: "relative",
    backgroundColor: "white",
  },

  bgBorder: {
    position: "absolute",
    top: 0,
    left: 0,
    width: PAGE_W,
    height: PAGE_H,
  },

  cert: {
    position: "relative",
    width: PAGE_W,
    height: PAGE_H,
    padding: PADDING,
    fontFamily: "Times-Roman",
  },

  headerLogosRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 40,
    paddingRight: 40,
    paddingTop: 10,
  },

  logoLeft: { width: 90, height: 90, objectFit: "contain" },
  logoCenter: {
    width: 80,
    height: 80,
    objectFit: "contain",
    marginLeft: 16,
    marginRight: 16,
  },
  logoRight: { width: 80, height: 80, objectFit: "contain" },

  body: {
    marginTop: 10,
    paddingLeft: 36,
    paddingRight: 36,
    textAlign: "center",
    position: "relative",
  },

  purple: { color: "#2e2a5e" },

  accreditation: { fontSize: 14, fontWeight: 700, marginBottom: 2 },
  awardThis: { fontSize: 10, letterSpacing: 2, fontWeight: 700, textTransform: "uppercase" },
  title: { marginTop: 8, fontSize: 24, fontWeight: 900 },
  certNo: { marginTop: 3, fontSize: 10, fontStyle: "italic" },

  toLabel: { marginTop: 14, fontSize: 14, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" },

  participantName: {
    marginTop: 10,
    fontSize: 28,
    fontWeight: 700,
    color: "#000",
    paddingBottom: 4,
    borderBottomWidth: 2,
    borderBottomColor: "#000",
    alignSelf: "center",
    paddingLeft: 12,
    paddingRight: 12,
  },

  completingLine: { marginTop: 12, fontSize: 12, fontWeight: 700 },
  trainingTitle: {
    marginTop: 6,
    fontSize: 16,
    fontWeight: 900,
    paddingLeft: 30,
    paddingRight: 30,
    lineHeight: 1.2,
  },

  dateVenueLine: { marginTop: 6, fontSize: 10, fontStyle: "italic", fontWeight: 700, color: "#000" },

  introWrap: { marginTop: 18, paddingLeft: 30, paddingRight: 30 },
  introText: { fontSize: 11, fontWeight: 800, textAlign: "center", color: "#000", lineHeight: 1.25 },

  topicsList: {
    marginTop: 12,
    paddingLeft: 65,
    paddingRight: 65,
    width: "100%",
    alignSelf: "center",
  },

  topicItemRow: { flexDirection: "row", marginBottom: 4 },

  topicsTwoColWrap: {
    marginTop: 12,
    paddingLeft: 55,
    paddingRight: 55,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 18,
  },
  topicsCol: { flex: 1 },

  topicText: { flex: 1, fontSize: 11, textAlign: "left", fontWeight: 900, color: "#44007B" },

  cpdBox: {
    position: "absolute",
    left: 20,
    bottom: 180,
    borderWidth: 2,
    borderColor: "#000",
    padding: 6,
  },
  cpdText: { fontSize: 10, fontWeight: 900, color: "#2e2a5e" },

  footerBlock: { marginTop: 14, alignItems: "center" },
  hoursLine: { fontSize: 10, fontWeight: 700, paddingLeft: 30, paddingRight: 30, lineHeight: 1.25, textAlign: "center" },
  awardedLine: { marginTop: 10, marginBottom: 14, fontSize: 10, fontWeight: 700, fontStyle: "italic", textAlign: "center" },

  signatoriesRow: {
    marginTop: 10,
    flexDirection: "row",
    width: "100%",
    paddingLeft: 50,
    paddingRight: 50,
    alignItems: "flex-start",
  },
  signatoriesBetween: { justifyContent: "space-between" },
  signatoriesCenter: { justifyContent: "center" },

  signatoryBox: {
    width: 250,
    alignItems: "center",
    position: "relative",
    minHeight: 95,
    paddingTop: 18,
    marginHorizontal: 10,
  },

  sigImagePrimary: {
    position: "absolute",
    top: -10,
    height: 42,
    width: 160,
    objectFit: "contain",
  },
  sigImageSecondary: {
    position: "absolute",
    top: -10,
    height: 60,
    width: 200,
    objectFit: "contain",
  },

  sigName: {
    width: "100%",
    fontSize: 12,
    fontWeight: 900,
    color: "#2e2a5e",
    textTransform: "uppercase",
    borderBottomWidth: 2,
    borderBottomColor: "#2e2a5e",
    textAlign: "center",
    paddingBottom: 4,
  },

  sigTitle: { marginTop: 4, fontSize: 9, fontWeight: 700, textAlign: "center", textTransform: "uppercase" },
  sigOrg: { marginTop: 2, fontSize: 9, fontWeight: 700, textAlign: "center" },
});

function withBase(base: string | undefined, path: string) {
  if (!path) return path;

  // already a URL or data URI
  if (/^https?:\/\//i.test(path) || path.startsWith("data:")) return path;

  if (!base) return path;

  const trimmedBase = base.replace(/\/+$/, "");
  const trimmedPath = path.replace(/^\/+/, "");
  return `${trimmedBase}/${trimmedPath}`;
}

// If your logo is a storage filename/path, convert to /storage/... URL
function toStorageUrl(base: string | undefined, storagePathOrUrl?: string | null) {
  if (!storagePathOrUrl) return "";
  // if it's already absolute or data URI, keep it
  if (/^https?:\/\//i.test(storagePathOrUrl) || storagePathOrUrl.startsWith("data:")) {
    return storagePathOrUrl;
  }
  // if caller already passed something like "storage/xxx.png"
  if (storagePathOrUrl.startsWith("storage/")) {
    return withBase(base, `/${storagePathOrUrl}`);
  }
  // default: treat it as file under /storage
  return withBase(base, `/storage/${storagePathOrUrl}`);
}

function ordinalSuffix(day: number) {
  return day % 10 === 1 && day !== 11
    ? "st"
    : day % 10 === 2 && day !== 12
      ? "nd"
      : day % 10 === 3 && day !== 13
        ? "rd"
        : "th";
}

function formatSameMonthRange(startDate: Date, endDate: Date) {
  const left = startDate.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  const rightDay = endDate.toLocaleDateString("en-US", { day: "numeric" });
  const year = endDate.toLocaleDateString("en-US", { year: "numeric" });
  return `${left}-${rightDay}, ${year}`;
}

function formatDifferentMonthRange(startDate: Date, endDate: Date) {
  const left = startDate.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  const right = endDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  return `${left} - ${right}`;
}

export const MedTechCertPdfDocument: React.FC<Props> = ({
  data,
  eventData,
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
  assetBaseUrl,
  logo,
}) => {
  const startDate = new Date(eventData.start_at);
  const endDate = new Date(eventData.end_at);

  const isSameMonth =
    startDate.getMonth() === endDate.getMonth() &&
    startDate.getFullYear() === endDate.getFullYear();

  const day = endDate.getDate();
  const suffix = ordinalSuffix(day);

  const participantFullName = `${data.first_name} ${data.middle_initial ? data.middle_initial + "." : ""} ${data.last_name}`;

  const dateRange = isSameMonth
    ? formatSameMonthRange(startDate, endDate)
    : formatDifferentMonthRange(startDate, endDate);

  const facilityLine = `${eventData.facility}, ${barangay}, ${municipality}, ${province}.`;

  const borderImg = withBase(assetBaseUrl, "/images/certBorder.png");
  const wahIcon = withBase(assetBaseUrl, "/images/wahIcon.png");
  const provLogo = withBase(assetBaseUrl, "/images/tarlacProvLogo.png");
  const esig = withBase(assetBaseUrl, "/images/EsigV2.png");

  // Use controller-provided logo (Event or Cluster logo)
  const centerLogo = toStorageUrl(assetBaseUrl, logo);

  const topics = selectedTopics ?? [];
  const useTwoColumns = topics.length > 18;

  const leftTopics = useTwoColumns ? topics.slice(0, Math.ceil(topics.length / 2)) : topics;
  const rightTopics = useTwoColumns ? topics.slice(Math.ceil(topics.length / 2)) : [];

  return (
    <Document>
      <Page size={[PAGE_W, PAGE_H]} style={styles.page}>
        <Image fixed style={styles.bgBorder} src={borderImg} />

        <View style={styles.cert} wrap={false}>
          <View style={styles.headerLogosRow}>
            <Image style={styles.logoLeft} src={wahIcon} />

            {centerLogo ? (
              <Image style={styles.logoCenter} src={centerLogo} />
            ) : (
              <View style={{ width: 110, height: 110, marginLeft: 16, marginRight: 16 }} />
            )}

            <Image style={styles.logoRight} src={provLogo} />
          </View>

          <View style={styles.body}>
            <Text style={[styles.accreditation, styles.purple]}>{accreditationCode ?? ""}</Text>
            <Text style={[styles.awardThis, styles.purple]}>Award This</Text>
            <Text style={[styles.title, styles.purple]}>CERTIFICATE OF COMPLETION</Text>
            <Text style={[styles.certNo, styles.purple]}>(Certificate #26-{fac_id}-{data.id})</Text>

            <Text style={[styles.toLabel, styles.purple]}>To</Text>
            <Text style={styles.participantName}>{participantFullName}</Text>

            <Text style={[styles.completingLine, styles.purple]}>
              for completing the {eventData.type} on
            </Text>

            <Text style={[styles.trainingTitle, styles.purple]}>{eventData.name}</Text>

            <Text style={styles.dateVenueLine}>
              from {dateRange} at {facilityLine}
            </Text>

            <View style={styles.introWrap}>
              <Text style={styles.introText}>
                This certificate is awarded based on the participants’ performance and attendance rating for the duration
                of the training. For this Certificate of Completion, the awardee satisfactorily completed all the
                requirements for the following EHR topics:
              </Text>
            </View>

            {/* TOPICS: 1 column up to 18; 2 columns when > 18 */}
            {!useTwoColumns ? (
              <View style={styles.topicsList}>
                {topics.map((topic, index) => (
                  <View key={`${topic}-${index}`} style={styles.topicItemRow}>
                    <Text style={styles.topicText}>{index + 1}. {topic}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.topicsTwoColWrap}>
                <View style={styles.topicsCol}>
                  {leftTopics.map((topic, idx) => (
                    <View key={`L-${topic}-${idx}`} style={styles.topicItemRow}>
                      <Text style={styles.topicText}>{idx + 1}. {topic}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.topicsCol}>
                  {rightTopics.map((topic, idx) => {
                    const num = leftTopics.length + idx + 1;
                    return (
                      <View key={`R-${topic}-${idx}`} style={styles.topicItemRow}>
                        <Text style={styles.topicText}>{num}. {topic}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            <View style={styles.footerBlock}>
              <Text style={styles.hoursLine}>
                This further certifies that the awardee successfully completed the required ({totalHours} hours) seminar
                and hands-on training.
              </Text>

              <Text style={styles.awardedLine}>
                This certificate is awarded this {day}
                {suffix} day of{" "}
                {endDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })} at {municipality}, {province}.
              </Text>

              <View
                style={[
                  styles.signatoriesRow,
                  includeWAHSignatories ? styles.signatoriesBetween : styles.signatoriesCenter,
                ]}
              >
                <View style={styles.signatoryBox}>
                  {!eventData.leader && <Image style={styles.sigImagePrimary} src={esig} />}
                  <Text style={styles.sigName}>{eventData.leader ?? "Oscar F. Picaso"}</Text>
                  <Text style={styles.sigTitle}>{eventData.position ?? "President"}</Text>
                  {!eventData.position && <Text style={styles.sigOrg}>Wireless Access for Health</Text>}
                </View>

                {includeWAHSignatories && (
                  <View style={styles.signatoryBox}>
                    <Image style={styles.sigImageSecondary} src={esig} />
                    <Text style={styles.sigName}>Oscar F. Picaso</Text>
                    <Text style={styles.sigTitle}>President</Text>
                    <Text style={styles.sigOrg}>Wireless Access for Health</Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          {isCPD && (
            <View style={styles.cpdBox}>
              <Text style={styles.cpdText}>CPD UNITS: {cpdCode}</Text>
            </View>
          )}
        </View>
      </Page>
    </Document>
  );
};