# Current Wall Photos

**Status: Proposed; not implemented.**

## Purpose

Show what a wall looks like based on a recent photo captured at the location. Map tiles, satellite imagery, and Google Street View can help users recognize an area, but none guarantees a current or exact view of the advertising wall.

## Recommended workflow

1. A user opens a wall from the map or wall directory.
2. They choose **Add current photo**, then take a photo on their device or upload one.
3. The photo is saved to that wall without replacing older photos.
4. The map popup shows the latest on-site photo as a thumbnail, with its date and a link to the wall's photo gallery.
5. The wall page shows the latest photo, when it was captured or uploaded, who added it, and any note.
6. Users can review earlier photos to compare the wall's condition over time.

## Map popup

The popup should keep the wall code, name, address, and status, then show one recent on-site photo preview. Selecting the preview or **View photos** opens the wall's full photo history; this keeps the map popup useful without crowding it with a large gallery.

If no on-site photo has been submitted, show a clear “No wall photos yet” message and keep the existing Street View link as optional location context. Do not use an old Street View or satellite image as a substitute for a current wall photo.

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

The map popup could also show a Google Street View Static API image when Google has panorama coverage near the wall. The thumbnail can link to Google Maps for the interactive panorama. This is a static, previously captured image—not a live view—and the nearest panorama may not show the wall itself.

This option requires a Google Cloud project, the Street View Static API enabled, an API key, and a billing account. Google's current pricing page lists a monthly free usage cap for Static Street View requests, then charges per request above that cap; check the [current pricing](https://developers.google.com/maps/billing-and-pricing/pricing) before launch. Restrict the key and set usage quotas and budget alerts. If Google has no imagery for a location, show the on-site photo if one exists or a clear no-imagery state.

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
