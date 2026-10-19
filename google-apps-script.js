function setup() {
  // Run this function manually once in the Apps Script editor 
  // to trigger the Google Drive authorization popup for WRITE access.
  var folder = DriveApp.getFolderById("1dPof5hFca66fxk9bJmllCxWr3yqJIBKj");
  var dummy = folder.createFile("test_auth.txt", "test");
  dummy.setTrashed(true); // Clean it up immediately
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    
    // The Google Drive folder ID provided
    var folderId = data.folderId || "1dPof5hFca66fxk9bJmllCxWr3yqJIBKj"; 
    var folder = DriveApp.getFolderById(folderId);
    
    var contentType = data.mimeType || "application/octet-stream";
    // The incoming base64 string might have a data URI prefix, if so we should just get the raw base64.
    // Assuming the React frontend sends raw base64 without prefix.
    var blob = Utilities.newBlob(Utilities.base64Decode(data.base64), contentType, data.fileName);
    
    var file = folder.createFile(blob);
    
    return ContentService.createTextOutput(JSON.stringify({
      "status": "success",
      "fileUrl": file.getUrl()
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      "status": "error", 
      "message": error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
