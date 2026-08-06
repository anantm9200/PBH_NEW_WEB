import urllib.request
from bs4 import BeautifulSoup

url = "https://www.purplebluehouse.com/"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
html = urllib.request.urlopen(req).read()
soup = BeautifulSoup(html, 'html.parser')

print("OG Tags found:")
for tag in soup.find_all('meta', property=lambda x: x and x.startswith('og:')):
    print(tag.get('property'), tag.get('content'))
