import { pick, types } from "@react-native-documents/picker";
import { Platform } from "react-native";
import RNFS from "react-native-fs";
import { Dialog_alert, Dialog_confirm } from "./dialog";

export type IFileImportType = "json" | "csv" | "any";

export async function FileImport_pickFile(fileType: IFileImportType = "any"): Promise<string | undefined> {
  try {
    const acceptedTypes =
      fileType === "csv"
        ? [types.csv, types.plainText]
        : fileType === "json"
          ? [types.json, types.plainText]
          : [types.allFiles];
    const [result] = await pick({ type: acceptedTypes, allowMultiSelection: false, copyTo: "cachesDirectory" });
    const uri = result?.fileCopyUri || result?.uri;
    if (!uri) {
      return undefined;
    }
    // Don't use decodeURIComponent, it breaks content:// URIs permissions
    return await RNFS.readFile(uri, "utf8");
  } catch (e) {
    const err = e as { code?: string; message?: string };
    if (err.code === "DOCUMENT_PICKER_CANCELED" || err.code === "OPERATION_CANCELED") {
      return undefined;
    }
    Dialog_alert("Import failed: " + (err.message ?? "Unknown error"));
    return undefined;
  }
}

export async function FileImport_confirm(message: string): Promise<boolean> {
  return Dialog_confirm(message);
}
