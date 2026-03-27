import LayoutMaxWidth from "@/components/common/layout/LayoutMaxWidth";
import {
  Stack,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  IconButton,
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DownloadIcon from "@mui/icons-material/Download";
import { useRef, useState } from "react";
import * as XLSX from "xlsx";

interface ConvertedFile {
  name: string;
  blob: Blob;
}

const ConverMokaToEsbPage = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<ConvertedFile[]>([]);

  const getOutputName = (name: string) => {
    const dotIndex = name.lastIndexOf(".");
    if (dotIndex === -1) return `${name}_output`;

    const base = name.slice(0, dotIndex);
    const ext = name.slice(dotIndex);

    return `${base}_output${ext}`;
  };

  const processFile = async (file: File) => {
    const buffer = await file.arrayBuffer();

    const workbook = XLSX.read(buffer, { type: "array" });

    const mokaSheetName = workbook.SheetNames.find(
      (s) => s.toLowerCase() === "moka",
    );

    if (!mokaSheetName) {
      alert(`Sheet MOKA not found in ${file.name}`);
      return;
    }

    const mokaSheet = workbook.Sheets[mokaSheetName];

    const rows: any[] = XLSX.utils.sheet_to_json(mokaSheet);

    const converted = rows.map((row) => ({
      "No Penjualan D": "",
      Gudang: "",
      "Kode Item": "",
      "Nama Item": `${row["Items"] ?? ""} ${row["Variant"] ?? ""}`.trim(),
      PID: "",
      Qty: row["Quantity"],
      Satuan: 1,
      Diskon: row["Discounts"],
      Harga: row["Gross Sales"],
      Pajak: row["Tax"],
      Proyek: "",
      Keterangan: "",
    }));

    const beeSheet = XLSX.utils.json_to_sheet(converted);

    const newWorkbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(newWorkbook, mokaSheet, "MOKA");
    XLSX.utils.book_append_sheet(newWorkbook, beeSheet, "BEE_ACC_");

    const output = XLSX.write(newWorkbook, {
      bookType: "xls",
      type: "array",
    });

    const blob = new Blob([output], {
      type: "application/vnd.ms-excel",
    });

    setFiles((prev) => [
      ...prev,
      {
        name: getOutputName(file.name),
        blob,
      },
    ]);
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const uploaded = event.target.files;
    if (!uploaded) return;

    const newFiles = Array.from(uploaded);

    for (const file of newFiles) {
      await processFile(file);
    }

    event.target.value = "";
  };

  const handleDownload = (file: ConvertedFile) => {
    const url = URL.createObjectURL(file.blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();

    URL.revokeObjectURL(url);
  };

  return (
    <LayoutMaxWidth>
      <Stack paddingY={4} gap={3} width="100%">
        <Typography variant="Title3Bold" align="center">
          Convert Moka to ESB
        </Typography>

        <Paper
          variant="outlined"
          sx={{
            borderStyle: "dashed",
            borderWidth: 2,
            borderColor: "divider",
            p: 5,
            textAlign: "center",
            cursor: "pointer",
            transition: "0.2s",
            "&:hover": {
              backgroundColor: "action.hover",
            },
          }}
          onClick={() => inputRef.current?.click()}
        >
          <Stack alignItems="center" gap={1}>
            <UploadFileIcon fontSize="large" />
            <Typography>Click to upload XLS files</Typography>
            <Typography variant="body2" color="text.secondary">
              Supports multiple files
            </Typography>
          </Stack>

          <input
            ref={inputRef}
            hidden
            type="file"
            multiple
            accept=".xls,.xlsx"
            onChange={handleFileChange}
          />
        </Paper>

        {files.length > 0 && (
          <Paper variant="outlined">
            <List>
              {files.map((file, index) => (
                <ListItem
                  key={index}
                  secondaryAction={
                    <IconButton onClick={() => handleDownload(file)}>
                      <DownloadIcon />
                    </IconButton>
                  }
                >
                  <ListItemText
                    primary={file.name}
                    secondary="Converted and ready to download"
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        )}
      </Stack>
    </LayoutMaxWidth>
  );
};

export default ConverMokaToEsbPage;
