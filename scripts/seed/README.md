# Example data generator

Makes `supabase/seed_example_data.sql` (groups in 3 towns of every US county
for every case type, with chat messages, community posts and comments).

1. Download the Census files into `scripts/seed/data/` (only needed to rebuild `cities.json`):
   - `counties.json`: `https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/State_County/MapServer/1/query?where=1%3D1&outFields=NAME,STATE,COUNTY&returnGeometry=false&f=json&resultRecordCount=5000`
   - `sub.csv`: `https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/cities/totals/sub-est2024.csv`
   - `places_by_county.txt`: `https://www2.census.gov/geo/docs/reference/codes2020/national_place_by_county2020.txt`
   Then run `python3 scripts/seed/gen_cities.py`.
2. Edit the templates in `gen_sql.py` if you like, then run
   `python3 scripts/seed/gen_sql.py supabase/seed_example_data.sql`.
