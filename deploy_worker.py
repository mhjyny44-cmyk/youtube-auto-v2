import requests

url = "https://api.cloudflare.com/client/v4/accounts/421edde9b80335c3d1b7dfc1f65c3838/workers/scripts/hidden-silence-0a49"
headers = {
    "Authorization": "Bearer cfut_uUHsCWcRHW2eSPfehPJgMYKsLN029PK4l85yuCiC0071d756",
    "Content-Type": "application/javascript"
}

with open("cloudflare/worker.js", "r", encoding="utf-8") as f:
    worker_code = f.read()

response = requests.put(url, headers=headers, data=worker_code.encode("utf-8"))
print(f"Status Code: {response.status_code}")
try:
    res_json = response.json()
    print(f"Success: {res_json.get('success')}")
    print(f"Full Response: {res_json}")
except Exception:
    print(f"Response Text: {response.text}")
