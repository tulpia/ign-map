// Utils (external libraries)
import { useEffect, useRef } from "react";
import { Controller, SubmitHandler, useFieldArray, useForm, useWatch } from "react-hook-form";
import {
  ActionIcon,
  Button,
  Checkbox,
  Fieldset,
  NumberInput,
  Select,
  Stack,
  TextInput,
  Textarea,
  Group,
  FileInput,
} from "@mantine/core";
import { IconFile, IconPhoto, IconPlus, IconTrash } from "@tabler/icons-react";

// Types
import { Trail, TrailCreate, TrailStage } from "../../api/trails/trails";
import {
  FASTPACK_SLEEP_LABELS,
  TRAIL_TECHNICITY_DESCRIPTIONS,
  TRAIL_TECHNICITY_LABELS,
  TrailTechnicity,
} from "../../api/trails/trails.enums";

// Utils
import { toDateTimeLocal } from "../../utils/trail";

const TECHNICITY_OPTIONS = Object.entries(TRAIL_TECHNICITY_LABELS).map(([value, label]) => ({
  value,
  label: `${label} : ${TRAIL_TECHNICITY_DESCRIPTIONS[Number(value) as TrailTechnicity]}`,
}));

const SLEEP_OPTIONS = Object.entries(FASTPACK_SLEEP_LABELS).map(
  ([value, label]) => ({ value, label })
);

// Chemin react-hook-form d'un champ d'étape
const stageField = <K extends keyof TrailStage>(index: number, key: K) =>
  // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
  `stages.${index}.${key}` as const;

// "YYYY-MM-DDTHH:mm" (heure locale) -> ISO UTC pour l'API
const toApiDateTime = (local: string): string => new Date(local).toISOString();

const isExistingTrail = (v?: TrailCreate | Trail | null): v is Trail =>
  !!v && typeof (v as Trail).id === "number";

const deriveTrailDefaults = (trail?: TrailCreate | Trail | null): TrailCreate => {
  if (isExistingTrail(trail)) {
    return {
      title: trail.title,
      description: trail.description,
      time_to_complete: trail.stats.time_to_complete,
      technicity: trail.stats.technicity,
      is_race: trail.is_race,
      race_start_at: toDateTimeLocal(trail.race?.start_at),
      race_end_at: toDateTimeLocal(trail.race?.end_at),
      race_url: trail.race?.url ?? "",
      is_fastpack: trail.is_fastpack,
      stages: trail.stages ?? [],
      trace: undefined as unknown as File,
      images: [],
    };
  }
  return {
    title: (trail as TrailCreate | undefined)?.title || "",
    description: (trail as TrailCreate | undefined)?.description || "",
    time_to_complete: (trail as TrailCreate | undefined)?.time_to_complete ?? null,
    technicity: (trail as TrailCreate | undefined)?.technicity || TrailTechnicity.PeuTechnique,
    is_race: (trail as TrailCreate | undefined)?.is_race ?? false,
    race_start_at: (trail as TrailCreate | undefined)?.race_start_at ?? "",
    race_end_at: (trail as TrailCreate | undefined)?.race_end_at ?? "",
    race_url: (trail as TrailCreate | undefined)?.race_url ?? "",
    is_fastpack: (trail as TrailCreate | undefined)?.is_fastpack ?? false,
    stages: (trail as TrailCreate | undefined)?.stages ?? [],
    trace: undefined as unknown as File,
    images: [],
  };
};

export interface TrailFormProps {
  defaultValues?: TrailCreate | Trail | null;
  onSubmit: (formData: FormData) => void;
  submitLabel?: string;
  isPending?: boolean;
}

export default function TrailForm({
  defaultValues,
  onSubmit,
  submitLabel = "Soumettre",
  isPending = false,
}: TrailFormProps) {
  const formRef = useRef<HTMLFormElement | null>(null);

  const initialDefaults = deriveTrailDefaults(defaultValues);

  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<TrailCreate>({
    defaultValues: initialDefaults,
  });

  const isRace = useWatch({ control, name: "is_race" });
  const isFastpack = useWatch({ control, name: "is_fastpack" });
  const {
    fields: stageFields,
    append: appendStage,
    remove: removeStage,
  } = useFieldArray({ control, name: "stages" });

  useEffect(() => {
    if (defaultValues) {
      reset(deriveTrailDefaults(defaultValues));
    }
  }, [defaultValues, reset]);

  const internalSubmit: SubmitHandler<TrailCreate> = (values) => {
    const formData = new FormData();

    formData.append("title", values.title);
    formData.append("description", values.description);
    if (values.time_to_complete) {
      formData.append("time_to_complete", String(values.time_to_complete));
    }
    formData.append("technicity", String(values.technicity));

    // Booléens en "1" / "0" (multipart)
    formData.append("is_race", values.is_race ? "1" : "0");
    if (values.is_race) {
      formData.append("race_start_at", toApiDateTime(values.race_start_at));
      if (values.race_end_at) {
        formData.append("race_end_at", toApiDateTime(values.race_end_at));
      }
      if (values.race_url) {
        formData.append("race_url", values.race_url);
      }
    }

    formData.append("is_fastpack", values.is_fastpack ? "1" : "0");
    if (values.is_fastpack) {
      values.stages.forEach((stage, index) => {
        formData.append(`stages[${String(index)}][name]`, stage.name);
        formData.append(`stages[${String(index)}][end_km]`, String(stage.end_km));
        if (stage.sleep_type) {
          formData.append(`stages[${String(index)}][sleep_type]`, stage.sleep_type);
        }
      });
    }

    if (values.trace) {
      formData.append("trace", values.trace as unknown as Blob);
    }

    const images = Array.isArray(values.images) ? values.images : [];
    images.forEach((file) => {
      formData.append("images[]", file as unknown as Blob);
    });

    onSubmit(formData);
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit(internalSubmit)}>
      <Stack>
        <Controller
          name="title"
          control={control}
          defaultValue=""
          rules={{ required: true }}
          render={({ field }) => (
            <TextInput
              withAsterisk
              value={field.value}
              onChange={(e) => {
                field.onChange(e.currentTarget.value);
              }}
              onBlur={field.onBlur}
              label="Titre"
              error={errors.title && "Veuillez renseigner un titre"}
            />
          )}
        />

        <Controller
          name="description"
          control={control}
          defaultValue=""
          rules={{ required: true }}
          render={({ field }) => (
            <Textarea
              withAsterisk
              value={field.value}
              onChange={(e) => {
                field.onChange(e.currentTarget.value);
              }}
              onBlur={field.onBlur}
              label="Description"
              rows={10}
              resize="vertical"
              error={errors.description && "Veuillez renseigner une description"}
            />
          )}
        />

        <Group grow align="flex-start">
          <Controller
            name="technicity"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <Select
                withAsterisk
                value={String(field.value)}
                onChange={(val) => {
                  field.onChange(val ? (Number(val) as TrailTechnicity) : null);
                }}
                label="Technicité"
                data={TECHNICITY_OPTIONS}
                error={errors.technicity && "Veuillez renseigner une technicité"}
              />
            )}
          />

          <Controller
            name="time_to_complete"
            control={control}
            render={({ field }) => (
              <NumberInput
                value={field.value ?? ""}
                onChange={(val) => {
                  field.onChange(val === "" ? null : Number(val));
                }}
                min={1}
                label="Temps de complétion (minutes)"
                description="Optionnel : sinon estimé depuis le km-effort"
              />
            )}
          />
        </Group>

        <Controller
          name="is_race"
          control={control}
          render={({ field }) => (
            <Checkbox
              checked={field.value}
              onChange={(e) => {
                field.onChange(e.currentTarget.checked);
              }}
              label="Ce tracé est aussi une course"
            />
          )}
        />

        {isRace && (
          <Fieldset legend="Course">
            <Stack>
              <Group grow align="flex-start">
                <Controller
                  name="race_start_at"
                  control={control}
                  rules={{ required: isRace }}
                  render={({ field }) => (
                    <TextInput
                      withAsterisk
                      type="datetime-local"
                      value={field.value}
                      onChange={(e) => {
                        field.onChange(e.currentTarget.value);
                      }}
                      label="Départ"
                      error={errors.race_start_at && "Veuillez renseigner la date de départ"}
                    />
                  )}
                />
                <Controller
                  name="race_end_at"
                  control={control}
                  render={({ field }) => (
                    <TextInput
                      type="datetime-local"
                      value={field.value}
                      onChange={(e) => {
                        field.onChange(e.currentTarget.value);
                      }}
                      label="Fin (optionnel)"
                    />
                  )}
                />
              </Group>
              <Controller
                name="race_url"
                control={control}
                render={({ field }) => (
                  <TextInput
                    type="url"
                    value={field.value}
                    onChange={(e) => {
                      field.onChange(e.currentTarget.value);
                    }}
                    label="Site de la course / inscriptions"
                    placeholder="https://"
                  />
                )}
              />
            </Stack>
          </Fieldset>
        )}

        <Controller
          name="is_fastpack"
          control={control}
          render={({ field }) => (
            <Checkbox
              checked={field.value}
              onChange={(e) => {
                field.onChange(e.currentTarget.checked);
                if (e.currentTarget.checked && stageFields.length === 0) {
                  appendStage([
                    { name: "Jour 1", end_km: 0, sleep_type: null },
                    { name: "Jour 2", end_km: 0, sleep_type: null },
                  ]);
                }
              }}
              label="Plan de fastpack sur plusieurs jours"
            />
          )}
        />

        {isFastpack && (
          <Fieldset legend="Étapes">
            <Stack>
              {stageFields.map((stage, index) => (
                <Group key={stage.id} grow align="flex-end" wrap="nowrap">
                  <Controller
                    name={stageField(index, "name")}
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <TextInput
                        withAsterisk
                        value={field.value}
                        onChange={(e) => {
                          field.onChange(e.currentTarget.value);
                        }}
                        label="Nom"
                        error={errors.stages?.[index]?.name && "Nom requis"}
                      />
                    )}
                  />
                  <Controller
                    name={stageField(index, "end_km")}
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <NumberInput
                        withAsterisk
                        value={field.value}
                        onChange={(val) => {
                          field.onChange(Number(val));
                        }}
                        min={0}
                        decimalScale={1}
                        label="Fin d'étape (km)"
                      />
                    )}
                  />
                  <Controller
                    name={stageField(index, "sleep_type")}
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onChange={(val) => {
                          field.onChange(val);
                        }}
                        clearable
                        label="Nuit"
                        data={SLEEP_OPTIONS}
                      />
                    )}
                  />
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    size="lg"
                    aria-label="Supprimer l'étape"
                    disabled={stageFields.length <= 2}
                    onClick={() => {
                      removeStage(index);
                    }}
                    style={{ flexGrow: 0 }}
                  >
                    <IconTrash size={18} />
                  </ActionIcon>
                </Group>
              ))}
              <Button
                variant="light"
                leftSection={<IconPlus size={16} />}
                onClick={() => {
                  appendStage({
                    name: `Jour ${String(stageFields.length + 1)}`,
                    end_km: 0,
                    sleep_type: null,
                  });
                }}
              >
                Ajouter une étape
              </Button>
            </Stack>
          </Fieldset>
        )}

        <Controller
          name="trace"
          control={control}
          rules={{ required: !isExistingTrail(defaultValues) }}
          render={({ field }) => (
            <FileInput
              withAsterisk={!isExistingTrail(defaultValues)}
              rightSection={<IconFile size={18} />}
              value={field.value as unknown as File}
              onChange={(file) => {
                field.onChange(file);
              }}
              label="Tracé GPX"
              accept=".gpx,application/gpx+xml"
              placeholder=".gpx"
              error={errors.trace && "Veuillez renseigner un tracé"}
            />
          )}
        />

        <Controller
          name="images"
          control={control}
          render={({ field }) => (
            <FileInput
              multiple
              rightSection={<IconPhoto size={18} />}
              value={field.value as unknown as File[]}
              onChange={(files) => {
                field.onChange(files);
              }}
              label="Images"
              accept="image/jpeg,image/png"
              placeholder=""
              error={errors.images && "Veuillez renseigner au moins une image"}
            />
          )}
        />

        <Button type="submit" disabled={isPending}>
          {submitLabel}
        </Button>
      </Stack>
    </form>
  );
}

// Provide defaultProps for non-required props to satisfy prop-type rule in JS linting
TrailForm.defaultProps = {
  defaultValues: undefined,
  submitLabel: "Soumettre",
  isPending: false,
};
