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
import { InputControl, SubmitButton } from 'formik-chakra-ui';
import {
  Participant,
  PostParticipantsRequest,
} from '../../../adapter/api/__generated';
import * as Yup from 'yup';

type ParticipantFormData = Omit<Participant, 'id' | 'createdAt' | 'updatedAt'> &
  Partial<Pick<Participant, 'id'>>;

const participantSchema = Yup.object().shape({
  name: Yup.string().required('Name ist erforderlich'),
  email: Yup.string()
    .email('Ungültige E-Mail')
    .required('E-Mail ist erforderlich'),
  phone: Yup.string(),
});

export const CreateParticipantModal = ({
  initialValues,
  onSubmit,
  ...restProps
}: Omit<ModalProps, 'children'> & {
  initialValues: ParticipantFormData | null;
  onSubmit?: (data: PostParticipantsRequest) => void;
}) => {
  return (
    <Modal {...restProps}>
      <ModalOverlay />
      <Formik<ParticipantFormData>
        initialValues={
          initialValues ?? {
            name: '',
            email: '',
            phone: '',
          }
        }
        validationSchema={participantSchema}
        onSubmit={(values, formikHelpers) => {
          // Only send allowed fields to avoid strict validation errors
          const payload: PostParticipantsRequest = {
            name: values.name,
            email: values.email,
            phone: values.phone,
          };
          onSubmit?.(payload);
          formikHelpers.setSubmitting(false);
        }}
      >
        <ModalContent as={Form}>
          <ModalHeader>
            {initialValues
              ? 'Teilnehmer bearbeiten'
              : 'Neuen Teilnehmer erstellen'}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <InputControl name="name" label="Name" isRequired />
              <InputControl
                name="email"
                label="E-Mail"
                inputProps={{ type: 'email' }}
                isRequired
              />
              <InputControl
                name="phone"
                label="Telefon"
                inputProps={{ type: 'tel' }}
              />
            </VStack>
          </ModalBody>
          <ModalFooter>
            <SubmitButton variant="neutralStrong">
              {initialValues
                ? 'Teilnehmer aktualisieren'
                : 'Teilnehmer erstellen'}
            </SubmitButton>
          </ModalFooter>
        </ModalContent>
      </Formik>
    </Modal>
  );
};
