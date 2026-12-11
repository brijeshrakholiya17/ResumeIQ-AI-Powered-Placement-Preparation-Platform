import { Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    color: "#000000",
    lineHeight: 1.3,
  },
  headerContainer: {
    textAlign: "center",
    marginBottom: 10,
    alignItems: "center",
  },
  name: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 0.5,
    marginBottom: 6,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 11,
    fontFamily: "Helvetica",
    marginBottom: 4,
    color: "#222222",
  },
  contactLine: {
    fontSize: 9,
    color: "#333333",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  sectionHeader: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
    paddingBottom: 2,
    marginTop: 10,
    marginBottom: 5,
    letterSpacing: 0.5,
  },
  itemContainer: {
    marginBottom: 6,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 2,
  },
  itemTitlePrimary: {
    fontFamily: "Helvetica-Bold",
  },
  itemTitleSecondary: {
    fontFamily: "Helvetica",
  },
  itemDate: {
    fontFamily: "Helvetica",
    fontSize: 9,
    textAlign: "right",
    color: "#222222",
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 2,
    paddingLeft: 6,
    paddingRight: 6,
  },
  bullet: {
    width: 10,
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
  },
  bulletText: {
    flex: 1,
    textAlign: "justify",
    fontSize: 9.2,
    lineHeight: 1.25,
  },
  skillRow: {
    flexDirection: "row",
    marginBottom: 2,
    flexWrap: "wrap",
  },
  skillCategory: {
    fontFamily: "Helvetica-Bold",
    marginRight: 4,
  },
});

function formatContact(basics, user) {
  const parts = [];
  const email = basics?.email || user?.email;
  const phone = basics?.phone || user?.phone;
  const location = basics?.location;

  if (email) parts.push(email);
  if (phone) parts.push(phone);
  if (location) parts.push(location);

  if (basics?.links && Array.isArray(basics.links)) {
    basics.links.forEach((l) => {
      if (typeof l === "string" && l.trim()) {
        parts.push(l.trim());
      } else if (l?.url) {
        parts.push(l.url.trim());
      }
    });
  }

  return parts.join(" | ");
}

export const PrecisionTemplate = ({ data, version, user, title, customOptions }) => {
  const p = data?.parsedSections || data || version?.parsedSections || {};
  const basics = p.basics || {};
  const experience = p.experience || [];
  const education = p.education || [];
  const skills = p.skills || [];
  const projects = p.projects || [];
  const certifications = p.certifications || [];
  const interests = p.interests || [];

  const displayName = basics.name?.trim() || user?.fullName || user?.name || "Candidate Name";
  const displayRole = basics.title?.trim() || title || "Software Engineer";
  const contactText = formatContact(basics, user);

  const themeColor = customOptions?.primaryColor || "#003366";

  const groupSkills = (skillsArray) => {
    if (!skillsArray || skillsArray.length === 0) return [];
    const groups = { Languages: [], Frontend: [], Backend: [], Database: [], Tools: [], Other: [] };

    skillsArray.forEach((skill) => {
      if (typeof skill !== "string") return;
      const s = skill.toLowerCase();
      if (s.match(/javascript|python|c\+\+|java|typescript|html|css|c#|golang|rust|php|ruby|swift|kotlin/)) {
        groups.Languages.push(skill);
      } else if (s.match(/react|tailwind|bootstrap|mui|frontend|ui|vue|angular|next|redux|sass/)) {
        groups.Frontend.push(skill);
      } else if (s.match(/node|express|api|socket|webrtc|backend|nest|django|flask|spring|fastapi/)) {
        groups.Backend.push(skill);
      } else if (s.match(/mongo|sql|postgres|database|redis|prisma|mysql|sqlite|dynamodb/)) {
        groups.Database.push(skill);
      } else if (s.match(/git|docker|linux|aws|cloud|multer|cloudinary|kubernetes|ci\/cd|firebase|vercel/)) {
        groups.Tools.push(skill);
      } else {
        groups.Other.push(skill);
      }
    });
    return Object.entries(groups).filter(([_, arr]) => arr.length > 0);
  };

  const categorizedSkills = groupSkills(skills);

  return (
    <Page size="A4" style={styles.page}>
      {/* ─── Header ─── */}
      <View style={styles.headerContainer}>
        {/* Gap (marginBottom: 6) and Dynamic Theme Color */}
        <Text style={[styles.name, { color: themeColor, marginBottom: 6 }]}>
          {displayName.toUpperCase()}
        </Text>
        {displayRole ? <Text style={styles.title}>{displayRole}</Text> : null}
        {contactText ? <Text style={styles.contactLine}>{contactText}</Text> : null}
      </View>

      {/* ─── Technical Skills ─── */}
      {categorizedSkills.length > 0 && (
        <View>
          <Text style={[styles.sectionHeader, { color: themeColor, borderBottomColor: themeColor }]}>
            TECHNICAL SKILLS
          </Text>
          <View style={styles.itemContainer}>
            {categorizedSkills.map(([category, items], idx) => (
              <View key={idx} style={styles.skillRow}>
                <Text style={styles.skillCategory}>{category}:</Text>
                <Text style={{ flex: 1, fontSize: 9.2 }}>{items.join(", ")}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* ─── Experience ─── */}
      {experience && experience.length > 0 && (
        <View>
          <Text style={[styles.sectionHeader, { color: themeColor, borderBottomColor: themeColor }]}>
            EXPERIENCE
          </Text>
          {experience.map((exp, i) => (
            <View key={i} style={styles.itemContainer}>
              <View style={styles.itemRow}>
                <Text style={{ flex: 1 }}>
                  <Text style={styles.itemTitlePrimary}>{exp.role || "Role"}</Text>
                  {exp.company ? (
                    <>
                      <Text style={styles.itemTitleSecondary}> | </Text>
                      <Text style={styles.itemTitleSecondary}>{exp.company}</Text>
                    </>
                  ) : null}
                  {exp.location ? (
                    <Text style={{ fontSize: 8.5, color: "#444" }}> ({exp.location})</Text>
                  ) : null}
                </Text>
                {exp.period ? <Text style={styles.itemDate}>{exp.period}</Text> : null}
              </View>
              {exp.bullets &&
                exp.bullets.map((b, j) => (
                  <View key={j} style={styles.bulletRow}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.bulletText}>{b}</Text>
                  </View>
                ))}
            </View>
          ))}
        </View>
      )}

      {/* ─── Projects ─── */}
      {projects && projects.length > 0 && (
        <View>
          <Text style={[styles.sectionHeader, { color: themeColor, borderBottomColor: themeColor }]}>
            PROJECTS
          </Text>
          {projects.map((proj, i) => (
            <View key={i} style={styles.itemContainer}>
              <View style={styles.itemRow}>
                <Text style={styles.itemTitlePrimary}>{proj.name || "Project"}</Text>
              </View>
              {/* Omitted Live Demo and GitHub links here intentionally */}
              {proj.description ? (
                <View style={styles.bulletRow}>
                  <Text style={styles.bullet}>•</Text>
                  <Text style={styles.bulletText}>{proj.description}</Text>
                </View>
              ) : null}
              {proj.tech && proj.tech.length > 0 ? (
                <View style={styles.bulletRow}>
                  <Text style={styles.bullet}>•</Text>
                  <Text style={styles.bulletText}>
                    <Text style={{ fontFamily: "Helvetica-Bold" }}>Tech Stack: </Text>
                    {proj.tech.join(", ")}
                  </Text>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      )}

      {/* ─── Education ─── */}
      {education && education.length > 0 && (
        <View>
          <Text style={[styles.sectionHeader, { color: themeColor, borderBottomColor: themeColor }]}>
            EDUCATION
          </Text>
          {education.map((edu, i) => (
            <View key={i} style={styles.itemContainer}>
              <View style={styles.itemRow}>
                <Text style={styles.itemTitlePrimary}>{edu.degree || "Degree"}</Text>
                {edu.period ? <Text style={styles.itemDate}>{edu.period}</Text> : null}
              </View>
              <View style={styles.itemRow}>
                <Text style={{ fontSize: 9.2, color: "#333" }}>
                  {edu.school}
                  {edu.location ? `, ${edu.location}` : ""}
                </Text>
                {edu.details ? (
                  <Text style={{ fontSize: 9, fontFamily: "Helvetica-Bold" }}>{edu.details}</Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      )}

      {/* ─── Certifications & Achievements ─── */}
      {certifications && certifications.length > 0 && (
        <View>
          <Text style={[styles.sectionHeader, { color: themeColor, borderBottomColor: themeColor }]}>
            CERTIFICATIONS & ACHIEVEMENTS
          </Text>
          {certifications.map((cert, i) => (
            <View key={i} style={styles.itemContainer}>
              <View style={styles.itemRow}>
                <Text style={{ flex: 1, fontSize: 9.2 }}>
                  <Text style={styles.itemTitlePrimary}>{cert.name}</Text>
                  {cert.issuer ? ` — ${cert.issuer}` : ""}
                </Text>
                {cert.year ? <Text style={styles.itemDate}>{cert.year}</Text> : null}
              </View>
            </View>
          ))}
        </View>
      )}

      {/* ─── Interests & Activities ─── */}
      {interests && interests.length > 0 && (
        <View>
          <Text style={[styles.sectionHeader, { color: themeColor, borderBottomColor: themeColor }]}>
            INTERESTS & ACTIVITIES
          </Text>
          <View style={styles.itemContainer}>
            <Text style={{ fontSize: 9.2 }}>{interests.join(" • ")}</Text>
          </View>
        </View>
      )}
    </Page>
  );
};

export default PrecisionTemplate;
