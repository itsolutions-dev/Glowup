// The saved configurations of a report, at the left of the toolbar (`configurations` on PivotGrid): a select
// of the configurations with «Create new» at its end, and Rename, Delete and Save for the one on show. The
// app keeps the configurations (`engine.getReport()` to save one, `engine.setReport()` to apply it); this
// only asks: a name for a new or renamed one, and a yes before a delete. A button shows only when its
// callback is given.
import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  AlertDialog,
  Button,
  Dialog,
  IconButton,
  Input,
  Select,
} from "@its/glowup-ui";
import type { LocalizationDictionary } from "../localization/types";
import { caption } from "./caption";
import type { PivotConfigurations } from "./props";

/** The select's value for its «Create new» entry; no configuration has this id. */
const CREATE = "\u0000create";

interface ConfigurationBarProps {
  configurations: PivotConfigurations;
  localization?: LocalizationDictionary;
}

type Asking = { mode: "create" | "rename"; name: string } | "delete" | null;

const ConfigurationBar = ({
  configurations,
  localization,
}: ConfigurationBarProps) => {
  const { items, value, onChange, onCreate, onRename, onDelete, onSave } =
    configurations;
  const [asking, setAsking] = useState<Asking>(null);
  const t = (key: string, fallback: string) =>
    caption(localization, "configurations", key, fallback);
  const current = items.find((c) => c.id === value);
  const options = [
    ...items.map((c) => ({ label: c.name, value: c.id })),
    ...(onCreate
      ? [
          {
            label: t("createNew", "Create new"),
            value: CREATE,
            icon: "plus" as const,
          },
        ]
      : []),
  ];
  const close = () => setAsking(null);
  const name = typeof asking === "object" && asking ? asking : null;
  const confirm = () => {
    if (!name || !name.name.trim()) return;
    if (name.mode === "create") onCreate?.(name.name.trim());
    else if (current) onRename?.(current.id, name.name.trim());
    close();
  };
  return (
    <View style={styles.bar}>
      <Select
        label={t("label", "Configuration")}
        labelPlacement="inside"
        density="dense"
        fullWidth={false}
        options={options}
        value={current?.id ?? null}
        onChange={(next) => {
          if (next === CREATE) setAsking({ mode: "create", name: "" });
          else if (next != null) onChange?.(next);
        }}
        testID="pivot-configurations"
      />
      {onRename && (
        <IconButton
          icon="pencil-outline"
          accessibilityLabel={t("rename", "Rename")}
          title={t("rename", "Rename")}
          disabled={!current}
          onClick={() =>
            current && setAsking({ mode: "rename", name: current.name })
          }
        />
      )}
      {onDelete && (
        <IconButton
          icon="delete-outline"
          accessibilityLabel={t("delete", "Delete")}
          title={t("delete", "Delete")}
          disabled={!current}
          onClick={() => setAsking("delete")}
        />
      )}
      {onSave && (
        <IconButton
          icon="content-save-outline"
          accessibilityLabel={t("save", "Save")}
          title={t("save", "Save")}
          disabled={!current}
          onClick={() => current && onSave(current.id)}
        />
      )}
      <Dialog
        visible={name !== null}
        onClose={close}
        title={
          name?.mode === "rename"
            ? t("renameTitle", "Rename configuration")
            : t("createTitle", "New configuration")
        }
        testID="pivot-configuration-name"
        actions={
          <>
            <Button variant="text" onClick={close}>
              {caption(localization, "buttons", "cancel", "Cancel")}
            </Button>
            <Button
              onClick={confirm}
              disabled={!name?.name.trim()}
              testID="pivot-configuration-confirm"
            >
              {name?.mode === "rename"
                ? t("rename", "Rename")
                : t("create", "Create")}
            </Button>
          </>
        }
      >
        <Input
          label={t("nameLabel", "Name")}
          value={name?.name ?? ""}
          onChange={(text) => name && setAsking({ ...name, name: text })}
        />
      </Dialog>
      <AlertDialog
        visible={asking === "delete"}
        title={t("deleteTitle", "Delete configuration")}
        message={t("deleteMessage", "Delete {name}?").replace(
          "{name}",
          current?.name ?? "",
        )}
        actionText={t("delete", "Delete")}
        cancelText={caption(localization, "buttons", "cancel", "Cancel")}
        destructive
        onAction={() => {
          if (current) onDelete?.(current.id);
          close();
        }}
        onCancel={close}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", gap: 4 },
});

export default ConfigurationBar;
