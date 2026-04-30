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
  HStack,
  Box,
} from '@chakra-ui/react';
import { Form, Formik } from 'formik';
import { InputControl, SubmitButton } from 'formik-chakra-ui';
import { Tag, PostTagsRequest } from '../../../adapter/api/__generated';
import * as Yup from 'yup';
import { useState, ChangeEvent } from 'react';

type TagFormData = Omit<Tag, 'id' | 'createdAt' | 'updatedAt'> &
  Partial<Pick<Tag, 'id'>>;

const tagSchema = Yup.object().shape({
  name: Yup.string().required('Name ist erforderlich'),
  color: Yup.string()
    .matches(
      /^#[0-9A-Fa-f]{6}$/,
      'Muss ein gültiger Hex-Farbcode sein (#RRGGBB)',
    )
    .required('Farbe ist erforderlich'),
});

const PRESET_COLORS = [
  '#3B82F6',
  '#EF4444',
  '#10B981',
  '#F59E0B',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#F97316',
];

export const CreateTagModal = ({
  initialValues,
  onSubmit,
  ...restProps
}: Omit<ModalProps, 'children'> & {
  initialValues: TagFormData | null;
  onSubmit?: (data: PostTagsRequest) => void;
}) => {
  const [selectedColor, setSelectedColor] = useState(
    initialValues?.color || PRESET_COLORS[0],
  );

  const ColorSwatch = ({
    color,
    selected,
    onSelect,
  }: {
    color: string;
    selected: boolean;
    onSelect: (color: string) => void;
  }) => (
    <Box
      w="40px"
      h="40px"
      bg={color}
      borderRadius="md"
      cursor="pointer"
      border={selected ? '3px solid black' : '2px solid gray'}
      onClick={() => onSelect(color)}
      _hover={{ transform: 'scale(1.1)' }}
      transition="transform 0.2s"
    />
  );

  const ColorPreview = ({ color, text }: { color: string; text: string }) => (
    <Box
      mt={4}
      p={4}
      bg={color}
      color="white"
      borderRadius="md"
      textAlign="center"
      fontWeight="bold"
    >
      Vorschau: {text || 'Tag-Name'}
    </Box>
  );

  return (
    <Modal {...restProps}>
      <ModalOverlay />
      <Formik<TagFormData>
        initialValues={
          initialValues ?? {
            name: '',
            color: PRESET_COLORS[0],
          }
        }
        validationSchema={tagSchema}
        onSubmit={(values, formikHelpers) => {
          const payload: PostTagsRequest = {
            name: values.name,
            color: values.color,
          };
          onSubmit?.(payload);
          formikHelpers.setSubmitting(false);
        }}
      >
        {({ setFieldValue, values }) => (
          <ModalContent as={Form}>
            <ModalHeader>
              {initialValues ? 'Tag bearbeiten' : 'Neuen Tag erstellen'}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <VStack spacing={4}>
                <InputControl name="name" label="Name" isRequired />

                <Box w="100%">
                  <InputControl
                    name="color"
                    label="Farbe (Hex-Code)"
                    inputProps={{
                      placeholder: '#3B82F6',
                      value: values.color,
                      onChange: (e: ChangeEvent<HTMLInputElement>) => {
                        const color = e.target.value;
                        setFieldValue('color', color);
                        setSelectedColor(color);
                      },
                    }}
                    isRequired
                  />

                  <HStack spacing={2} mt={2} flexWrap="wrap">
                    {PRESET_COLORS.map((color) => (
                      <ColorSwatch
                        key={color}
                        color={color}
                        selected={values.color === color}
                        onSelect={(c) => {
                          setFieldValue('color', c);
                          setSelectedColor(c);
                        }}
                      />
                    ))}
                  </HStack>

                  <ColorPreview color={selectedColor} text={values.name} />
                </Box>
              </VStack>
            </ModalBody>
            <ModalFooter>
              <SubmitButton variant="neutralStrong">
                {initialValues ? 'Tag aktualisieren' : 'Tag erstellen'}
              </SubmitButton>
            </ModalFooter>
          </ModalContent>
        )}
      </Formik>
    </Modal>
  );
};
