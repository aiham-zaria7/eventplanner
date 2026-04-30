import {
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  ModalProps,
  VStack,
} from '@chakra-ui/react';
import { Form, Formik } from 'formik';
import { InputControl, SubmitButton, TextareaControl } from 'formik-chakra-ui';
import { Event, PostEventsRequest } from '../../../adapter/api/__generated';
import * as Yup from 'yup';

type EventFormData = Omit<
  Event,
  'id' | 'createdAt' | 'updatedAt' | 'tags' | 'participants'
> &
  Partial<Pick<Event, 'id'>>;

const eventSchema = Yup.object().shape({
  title: Yup.string().required('Titel ist erforderlich'),
  location: Yup.string().required('Ort ist erforderlich'),
  date: Yup.string().required('Datum ist erforderlich'),
  description: Yup.string(),
  imageUrl: Yup.string().url('Muss eine gültige URL sein'),
});

export const EventModal = ({
  initialValues,
  onSubmit,
  ...restProps
}: Omit<ModalProps, 'children'> & {
  initialValues: EventFormData | null;
  onSubmit?: (data: PostEventsRequest) => void;
}) => {
  // Helper function to convert Date to datetime-local format in local timezone
  const toLocalDatetimeString = (date: string | Date): string => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  return (
    <Modal {...restProps}>
      <ModalOverlay />
      <Formik<EventFormData>
        enableReinitialize
        initialValues={
          initialValues
            ? {
                ...initialValues,
                // Convert to local datetime format without timezone conversion
                date: toLocalDatetimeString(initialValues.date),
              }
            : {
                title: '',
                location: '',
                date: toLocalDatetimeString(new Date()),
                description: '',
                imageUrl: '',
              }
        }
        validationSchema={eventSchema}
        onSubmit={(values, formikHelpers) => {
          // Only send allowed fields to avoid strict validation errors
          const payload: PostEventsRequest = {
            title: values.title,
            description: values.description,
            location: values.location,
            date: values.date,
            imageUrl: values.imageUrl,
          };
          onSubmit?.(payload);
          formikHelpers.setSubmitting(false);
        }}
      >
        <ModalContent as={Form}>
          <ModalHeader>
            {initialValues ? 'Event bearbeiten' : 'Neues Event erstellen'}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <InputControl name="title" label="Titel" isRequired />
              <InputControl name="location" label="Ort" isRequired />
              <InputControl
                name="date"
                label="Datum"
                inputProps={{ type: 'datetime-local' }}
                isRequired
              />
              <TextareaControl name="description" label="Beschreibung" />
              <InputControl
                name="imageUrl"
                label="Bild-URL"
                inputProps={{ type: 'url', placeholder: 'https://...' }}
              />
            </VStack>
          </ModalBody>
          <ModalFooter>
            <SubmitButton variant="neutralStrong">
              {initialValues ? 'Event aktualisieren' : 'Event erstellen'}
            </SubmitButton>
          </ModalFooter>
        </ModalContent>
      </Formik>
    </Modal>
  );
};
