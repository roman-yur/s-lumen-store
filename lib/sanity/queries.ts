/** Scents offered on a product. Drops dangling references and inactive scents. */
export const PRODUCT_SCENTS_PROJECTION = `"scents": scents[defined(scent) && scent->active != false]{
  "id": scent->_id,
  "name": scent->name,
  "slug": scent->slug.current,
  "description": scent->description,
  "notes": scent->notes,
  "isUnscented": coalesce(scent->isUnscented, false),
  "image": scent->image{asset, alt, hotspot, crop},
  "family": scent->family->{ "id": _id, name, "slug": slug.current },
  "inStock": coalesce(inStock, true),
  "sortOrder": scent->sortOrder
} | order(sortOrder asc, name asc)`;

const PRODUCT_PROJECTION = `{
  _id, name, "slug": slug.current, price, inStock,
  ${PRODUCT_SCENTS_PROJECTION}
}`;

export const PRODUCT_LIST_QUERY = `*[_type == "product" && defined(slug.current)] | order(sortOrder asc)${PRODUCT_PROJECTION}`;

export const PRODUCT_BY_SLUG_QUERY = `*[_type == "product" && slug.current == $slug][0]${PRODUCT_PROJECTION}`;

export const SCENT_FAMILIES_QUERY = `*[_type == "scentFamily" && defined(slug.current)] | order(sortOrder asc, name asc){
  "id": _id, name, "slug": slug.current, description, sortOrder,
  "image": image{asset, alt, hotspot, crop}
}`;

/** Active scents; `$familySlug` may be null to return all families. */
export const SCENTS_QUERY = `*[_type == "scent" && defined(slug.current) && active != false && (!defined($familySlug) || family->slug.current == $familySlug)] | order(sortOrder asc, name asc){
  "id": _id, name, "slug": slug.current, description, notes,
  "isUnscented": coalesce(isUnscented, false), sortOrder,
  "image": image{asset, alt, hotspot, crop},
  "family": family->{ "id": _id, name, "slug": slug.current }
}`;
