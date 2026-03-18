# products 테이블 구조 (soozip product Supabase - rrtbkrewrgqobyjhkolw)

| column_name | data_type | is_nullable | column_default |
|---|---|---|---|
| id | uuid | NO | gen_random_uuid() |
| brand_name | text | NO | ''::text |
| product_name | text | NO | ''::text |
| sku_code | text | YES | NULL |
| main_category | text | NO | ''::text |
| sub_category | text | NO | ''::text |
| tags | ARRAY | YES | NULL |
| original_price | numeric | NO | 0 |
| sale_price | numeric | NO | 0 |
| discount_rate | numeric | YES | 0 |
| commission_rate | numeric | YES | 0 |
| status | text | NO | 'draft' |
| created_at | timestamp with time zone | NO | now() |
| updated_at | timestamp with time zone | NO | now() |

총 14개 컬럼, 14 rows

## product_images 테이블

| column_name | data_type | is_nullable | column_default |
|---|---|---|---|
| id | uuid | NO | gen_random_uuid() |
| product_id | uuid | NO | NULL |
| image_type | text | NO | 'sub'::text |
| image_url | text | NO | ''::text |
| file_name | text | YES | NULL |
| sort_order | integer | NO | 0 |
| created_at | timestamp with time zone | NO | now() |

## 관련 테이블
- product_detail_images
- product_detail_page
- product_images
- product_notice
- product_options
- product_return_info
- product_shipping
