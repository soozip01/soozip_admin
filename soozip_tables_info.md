# soozip Supabase 프로젝트 (lrozgykdsydvoppqnjdl) 테이블 구조

## 테이블 목록
- product_detail_images
- product_detail_page
- product_images
- product_notice
- product_options
- product_return_info
- product_shipping
- products
- styling_package_items
- styling_packages
- survey_submissions
- users

## 핵심 발견
- styling_packages, styling_package_items 테이블이 이미 soozip 프로젝트에 존재
- products 테이블도 soozip 프로젝트에 존재 (상품 데이터도 이전됨)
- 즉, 모든 패키지 관련 API를 stylingSupabase 클라이언트로 변경하면 됨
- 상품 검색도 stylingSupabase에서 가능
