# Current Wall Photos

**Status: Implemented for manual photo uploads and optional Google Street View thumbnails.**

## Purpose

Show what a wall looks like based on a recent photo captured at the location. Map tiles, satellite imagery, and Google Street View can help users recognize an area, but none guarantees a current or exact view of the advertising wall.

## Recommended workflow

1. A user opens a wall from the map or wall directory.
2. On the wall details page, they choose **Add current photo**, then take a photo on their device or upload one.
3. The photo is saved to that wall without replacing older photos.
4. The map popup shows the latest team photo as a thumbnail and links to the wall details page.
5. The wall page shows recent photos and their upload dates.

## Map popup

The popup keeps the wall code, name, address, and status, then shows the latest team photo and an optional Google Street View thumbnail. Use the existing **Open Street View** link for the interactive Google Maps view.

If no team photo has been submitted, the popup still shows Street View when the API key and coverage are available. Street View is not a substitute for a current wall photo.

## Information to record

- The wall the photo belongs to.
- The image and a short optional note.
- The person who submitted it.
- The capture time when the app takes the photo; otherwise, clearly label the time as the upload time.
- Device location and GPS accuracy only when available and permission is granted. Do not treat the wall's registered coordinates as the photo's capture location.

An uploaded image may have been taken earlier. The app should not label it “live” or “verified now” based only on its upload time.

## What “current” means

A photo is current only as of when it was taken. The interface should show its date and uploader prominently so users can judge whether it is recent enough for their needs. It should not imply continuous monitoring.

Street View and satellite basemaps can remain as supplementary location context. Their update schedules vary, and they may not show the wall face clearly or recently.

## Google Street View thumbnail option

The map popup can show a Google Street View Static API image when Google has panorama coverage near the wall. This is a static, previously captured image—not a live view—and the nearest panorama may not show the wall itself.

This option requires a Google Cloud project, the Street View Static API enabled, an API key, and a billing account. Set `NEXT_PUBLIC_GOOGLE_STREET_VIEW_API_KEY` in the local environment and deployment environment. Requests are made only when a marker popup opens, not for every wall when the map first loads. Google's current pricing page lists a monthly free usage cap for Static Street View requests, then charges per request above that cap; check the [current pricing](https://developers.google.com/maps/billing-and-pricing/pricing) before launch. Restrict the key by website referrer and API, set usage quotas and budget alerts. If Google has no imagery for a location, the popup shows an unavailable message.

See Google's [Street View Static API overview](https://developers.google.com/maps/documentation/streetview/overview) for request and security requirements.

## Storage and privacy considerations

- Store photos privately and serve them only to authorized users.
- Keep each new photo as a separate record so the team can compare changes over time.
- Set reasonable file type and size limits and define a retention policy before launch.
- Ask for device location only when needed; record whether it was available and its accuracy.
- Frame photos on the wall itself where practical, avoiding unnecessary capture of people, vehicle plates, or nearby private areas.
- Confirm access rules, storage policies, and any applicable privacy requirements before using real operational photos.

Existing project, inspection, and photo records must remain untouched while this feature is designed. Check the existing database and storage constraints before choosing whether to reuse or create a photo data model.

## Live camera alternative

Continuous live imagery would require a camera at each wall, reliable power and connectivity, secure access, maintenance, and likely recurring costs. It also introduces additional privacy and operational requirements. For a distributed inventory, staff-captured photos are the simpler starting point.
