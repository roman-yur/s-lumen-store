/** Scents offered on a product. Drops dangling references and inactive scents. */
export const PRODUCT_SCENTS_PROJECTION = `"scents": scents[defined(scent) && scent->active != false]{
  "id": scent->_id,
  "name": scent->name,
  "slug": scent->slug.current,
  "description": scent->description,
  "notes": scent->notes,
  "isUnscented": coalesce(scent->isUnscented, false),
  "image": scent->image{asset, alt, hotspot, crop},
  "inStock": coalesce(inStock, true),
  "sortOrder": scent->sortOrder
} | order(sortOrder asc, name asc)`;

const PRODUCT_PROJECTION = `{
  _id, name, "slug": slug.current, price, inStock,
  ${PRODUCT_SCENTS_PROJECTION}
}`;

export const PRODUCT_LIST_QUERY = `*[_type == "product" && defined(slug.current)] | order(sortOrder asc)${PRODUCT_PROJECTION}`;

export const PRODUCT_BY_SLUG_QUERY = `*[_type == "product" && slug.current == $slug][0]${PRODUCT_PROJECTION}`;
