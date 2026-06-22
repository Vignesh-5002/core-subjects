import urllib.request
import urllib.error

url = "https://www.geeksforgeeks.org/computer-networks/basics-computer-networking/"
headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
}

req = urllib.request.Request(url, headers=headers)
try:
    with urllib.request.urlopen(req, timeout=10) as response:
        html = response.read().decode('utf-8')
        print("Success! HTML length:", len(html))
        if "article--viewer_content" in html:
            print("Found article content class!")
        else:
            print("Could NOT find article content class.")
except Exception as e:
    print("Error:", e)
