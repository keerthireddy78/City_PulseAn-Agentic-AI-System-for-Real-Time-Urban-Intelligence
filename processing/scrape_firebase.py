import os
import requests
import snscrape.modules.twitter as sntwitter
import firebase_admin
from firebase_admin import credentials, firestore, storage

# ---------------------------
# Firebase Setup
# ---------------------------
cred = credentials.Certificate("../serviceAccountKey.json")   # adjust path if needed
firebase_admin.initialize_app(cred, {
    "storageBucket": "your-project-id.appspot.com"            # 🔹 replace with your bucket name
})

db = firestore.client()
bucket = storage.bucket()

# ---------------------------
# Scrape Twitter Data
# ---------------------------
query = "Hyderabad flood OR traffic since:2025-09-20 until:2025-09-24"
limit = 5
posts = []

for i, tweet in enumerate(sntwitter.TwitterSearchScraper(query).get_items()):
    if i >= limit:
        break
    
    # Collect post info
    post = {
        "text": tweet.content,
        "date": tweet.date,
        "url": tweet.url,
        "user": tweet.user.username,
        "media": []
    }

    # Download attached media if available
    if tweet.media:
        for media in tweet.media:
            if hasattr(media, "fullUrl"):  # image or video
                media_url = media.fullUrl
                filename = media_url.split("/")[-1]
                
                # Download image locally
                try:
                    img_data = requests.get(media_url, timeout=10).content
                    with open(filename, "wb") as f:
                        f.write(img_data)
                    
                    # Upload to Firebase Storage
                    blob = bucket.blob(f"scrape_reports/{filename}")
                    blob.upload_from_filename(filename)
                    image_url = blob.public_url
                    
                    post["media"].append(image_url)
                    
                    # Clean up local file
                    os.remove(filename)
                except Exception as e:
                    print(f"⚠️ Failed to process media {media_url}: {e}")

    posts.append(post)

# ---------------------------
# Store in Firestore (scrape_reports)
# ---------------------------
for post in posts:
    db.collection("scrape_reports").add({
        "text": post["text"],
        "summary": post["text"],  # 🔹 placeholder, later replace with Gemini/GPT summary
        "image_urls": post["media"],
        "user": post["user"],
        "date": post["date"].isoformat(),
        "source_url": post["url"]
    })

print(f"✅ Uploaded {len(posts)} scrape reports to Firestore (scrape_reports collection)")
