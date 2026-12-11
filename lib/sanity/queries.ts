import { defineQuery } from "next-sanity";

/**
 * Every public query filters out placeholders, so seeded TODO content never
 * reaches the site. Testimonials also need client approval, logos need permission.
 */

const IMAGE = /* groq */ `{ ..., asset->{ _id, url, metadata { lqip, dimensions } } }`;
const MEDIA = /* groq */ `{ image ${IMAGE}, muxPlaybackId, hasSpeech }`;

const WORK_CARD = /* groq */ `{
  _id,
  title,
  "slug": slug.current,
  "client": client->name,
  year,
  disciplines,
  industry,
  heroMedia ${MEDIA},
  cardMedia ${MEDIA},
  "headlineResult": results[0]
}`;

export const SETTINGS_QUERY = defineQuery(`*[_id == "siteSettings"][0]{
  title, legalName, tagline, description,
  email, pressEmail, careersEmail, phones[]{display, e164}, whatsapp,
  address, socials[]{platform, url}, calLink,
  heroHeadlines, showreel, headlineStats[]{value, label},
  studioIntro, values[]{title, body}, recognition[]{title, source, year, url},
  beazifyUrl, beazifyOneLiner, beazifyReferralCode
}`);

export const SERVICES_QUERY = defineQuery(`*[_type == "service" && placeholder != true] | order(order asc){
  _id, title, "slug": slug.current, promise, deliverables, timeline, startingPrice, poweredByBeazify
}`);

export const SERVICE_QUERY =
  defineQuery(`*[_type == "service" && slug.current == $slug && placeholder != true][0]{
  _id, title, "slug": slug.current, promise, problem, deliverables, timeline, startingPrice,
  processSteps[]{title, body}, poweredByBeazify, seo,
  "faqs": *[_type == "faq" && placeholder != true && references(^._id)] | order(order asc){_id, question, answer},
  "work": *[_type == "caseStudy" && placeholder != true && references(^._id)] | order(orderRank asc)[0...4]${WORK_CARD}
}`);

export const FEATURED_WORK_QUERY = defineQuery(
  `*[_type == "caseStudy" && placeholder != true && featured == true] | order(orderRank asc, year desc)[0...6]${WORK_CARD}`,
);

export const WORK_INDEX_QUERY = defineQuery(
  `*[_type == "caseStudy" && placeholder != true] | order(orderRank asc, year desc)${WORK_CARD}`,
);

export const CASE_STUDY_SLUGS_QUERY = defineQuery(
  `*[_type == "caseStudy" && placeholder != true && defined(slug.current)].slug.current`,
);

export const CASE_STUDY_QUERY =
  defineQuery(`*[_type == "caseStudy" && slug.current == $slug && placeholder != true][0]{
  _id, title, "slug": slug.current, year, disciplines, industry, orderRank,
  "client": client->{name, website},
  "services": services[]->{title, "slug": slug.current},
  heroMedia ${MEDIA},
  snapshot, challenge,
  process[]${IMAGE},
  solution[]{
    ...,
    _type == "imageBlock" => { width, image ${IMAGE} },
    _type == "imagePair" => { left ${IMAGE}, right ${IMAGE} },
    _type == "videoBlock" => { caption, media ${MEDIA} },
    _type == "deviceMockup" => { device, caption, screens[]${IMAGE} },
    _type == "beforeAfter" => { caption, before ${IMAGE}, after ${IMAGE} }
  },
  results[]{value, label},
  "testimonial": select(
    testimonial->placeholder != true && testimonial->approved == true => testimonial->{
      quote, name, title, "company": company->name, photo ${IMAGE}
    }
  ),
  "credits": credits[]->[placeholder != true]{name, role, "slug": slug.current},
  madeWithBeazify{
    summary,
    gallery[]${IMAGE},
    "products": products[]->[placeholder != true]{name, "slug": slug.current, short}
  },
  tldr, seo,
  "next": coalesce(
    *[_type == "caseStudy" && placeholder != true && _id != ^._id &&
      (orderRank > ^.orderRank || (orderRank == ^.orderRank && title > ^.title))]
      | order(orderRank asc, title asc)[0]${WORK_CARD},
    *[_type == "caseStudy" && placeholder != true && _id != ^._id] | order(orderRank asc, title asc)[0]${WORK_CARD}
  )
}`);

export const TEAM_QUERY = defineQuery(`*[_type == "teamMember" && placeholder != true] | order(order asc){
  _id, name, "slug": slug.current, role, bio, linkedin, photo ${IMAGE}, candid ${IMAGE}
}`);

export const TESTIMONIALS_QUERY =
  defineQuery(`*[_type == "testimonial" && placeholder != true && approved == true]{
  _id, quote, name, title, "company": company->name, photo ${IMAGE}
}`);

export const CLIENT_LOGOS_QUERY =
  defineQuery(`*[_type == "client" && placeholder != true && logoPermission == true && showInMarquee == true && defined(logo.asset)] | order(name asc){
  _id, name, website, logo ${IMAGE}
}`);

export const ARTICLES_QUERY =
  defineQuery(`*[_type == "article" && placeholder != true && publishedAt <= now()] | order(publishedAt desc){
  _id, title, "slug": slug.current, category, excerpt, publishedAt,
  "author": author->{name, role},
  cover ${IMAGE},
  "readingMinutes": round(length(pt::text(body)) / 5 / 220)
}`);

export const ARTICLE_QUERY =
  defineQuery(`*[_type == "article" && slug.current == $slug && placeholder != true][0]{
  _id, title, "slug": slug.current, category, excerpt, publishedAt, tldr, seo,
  "author": author->{name, role, "slug": slug.current, photo ${IMAGE}},
  cover ${IMAGE},
  body[]{ ..., _type == "figure" => ${IMAGE} },
  "readingMinutes": round(length(pt::text(body)) / 5 / 220),
  "relatedServices": relatedServices[]->{title, "slug": slug.current}
}`);

export const ARTICLE_SLUGS_QUERY = defineQuery(
  `*[_type == "article" && placeholder != true && defined(slug.current)].slug.current`,
);

export const GENERAL_FAQS_QUERY =
  defineQuery(`*[_type == "faq" && placeholder != true && !defined(service)] | order(order asc){
  _id, question, answer
}`);

export const BEAZIFY_PRODUCTS_QUERY =
  defineQuery(`*[_type == "beazifyProduct" && placeholder != true] | order(order asc){
  _id, name, "slug": slug.current, short, category, startingPrice, baseQty, unit, turnaround, featured, image ${IMAGE}
}`);

export const ROLES_QUERY =
  defineQuery(`*[_type == "jobRole" && placeholder != true && open == true] | order(postedAt desc){
  _id, title, "slug": slug.current, employmentType, location, summary, applyUrl, postedAt
}`);
