var DEFAULT_FOLDER_ID = "1SvhDvXV4TxdeT7Qj1uHo0C-zkZ2KzxfV";

var PORTAL_OPEN_ISO = "2026-12-19T23:59:00+05:30";
var PORTAL_CLOSE_ISO = "2027-01-19T23:59:00+05:30";

var ALLOWED_TEAMS = {
  "fade": "mohanuvaram123@gmail.com",
  "legacy aurora": "shanaya.shanu004@gmail.com",
  "team zentix": "nhmhasara@gmail.com",
  "zeus": "thamelsamith@gmail.com",
  "ideonix": "dasununimail@gmail.com",
  "knurdz": "sadeepahearth@gmail.com",
  "pixelpioneers": "kajanika955@gmail.com",
  "empty plate": "chathuminivishmi@gmail.com",
  "synthex6": "sankhakuruppu@gmail.com",
  "team sustera": "ushanchathushka2002@gmail.com"
};

function setup() {
  // Run this function manually once in the Apps Script editor
  // to trigger the Google Drive authorization popup for WRITE access.
  var folder = DriveApp.getFolderById(DEFAULT_FOLDER_ID);
  var dummy = folder.createFile("test_auth.txt", "test");
  dummy.setTrashed(true); // Clean it up immediately
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var now = new Date();
    var openDate = new Date(PORTAL_OPEN_ISO);
    var closeDate = new Date(PORTAL_CLOSE_ISO);

    if (now < openDate) {
      return jsonResponse({
        "status": "error",
        "message": "The submission portal is not open yet."
      });
    }

    if (now > closeDate) {
      return jsonResponse({
        "status": "error",
        "message": "The submission portal has closed."
      });
    }

    var data = JSON.parse(e.postData.contents);
    var teamKey = (data.teamName || "").toString().trim().toLowerCase();
    var leaderEmail = (data.leaderEmail || "").toString().trim().toLowerCase();

    if (!teamKey || !ALLOWED_TEAMS[teamKey] || ALLOWED_TEAMS[teamKey] !== leaderEmail) {
      return jsonResponse({
        "status": "error",
        "message": "Unauthorized: Only registered team leaders of selected teams can submit."
      });
    }

    var fileName = (data.fileName || "").toString().trim();
    var contentType = (data.mimeType || "").toString().trim().toLowerCase();
    if (!fileName.toLowerCase().endsWith(".pdf") || contentType !== "application/pdf") {
      return jsonResponse({
        "status": "error",
        "message": "Invalid file type: Only PDF (.pdf) files are accepted."
      });
    }

    var folderId = data.folderId || DEFAULT_FOLDER_ID;
    var folder = DriveApp.getFolderById(folderId);

    var blob = Utilities.newBlob(
      Utilities.base64Decode(data.base64),
      "application/pdf",
      fileName
    );

    var file = folder.createFile(blob);

    return jsonResponse({
      "status": "success",
      "fileUrl": file.getUrl()
    });
  } catch (error) {
    return jsonResponse({
      "status": "error",
      "message": error.toString()
    });
  }
}
