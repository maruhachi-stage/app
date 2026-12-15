import { z } from 'zod'
import { createMemberRequestSchema } from '#application/dto/members.js'
import { sendOtpRequestSchema, verifyOtpRequestSchema } from '#application/dto/auth.js'
import {
  quoteRequestSchema,
  holdRequestSchema,
  createReservationRequestSchema,
  cancelReservationRequestSchema,
} from '#application/dto/reservation-dto.js'
import { posSaleRequestSchema } from '#application/dto/pos-dto.js'
import {
  staffLoginRequestSchema,
  staffVerifyOtpRequestSchema,
  staffChangePasswordRequestSchema,
  staffCreateAccountRequestSchema,
  staffUpdateAccountRequestSchema,
  staffMeResponseSchema,
  staffLoginResponseSchema,
  staffVerifyOtpResponseSchema,
  staffResendOtpResponseSchema,
  staffLogoutResponseSchema,
  staffChangePasswordResponseSchema,
  staffAccountsResponseSchema,
  staffCreateAccountResponseSchema,
  staffUpdateAccountResponseSchema,
  staffResetOtpResponseSchema,
} from '#application/dto/staff-auth.js'
import { staffOverviewSchema } from '#application/dto/staff-dto.js'
import {
  staffStageDetailSchema,
  staffStageListSchema,
  staffStageUpdateRequestSchema,
  staffStageUpdateResponseSchema,
} from '#application/dto/staff-stage-dto.js'

export const requestSchemas = {
  CreateMemberRequest: createMemberRequestSchema,
  OtpSendRequest: sendOtpRequestSchema,
  OtpVerifyRequest: verifyOtpRequestSchema,
  QuoteRequest: quoteRequestSchema,
  HoldRequest: holdRequestSchema,
  CreateReservationRequest: createReservationRequestSchema,
  CancelReservationRequest: cancelReservationRequestSchema,
  PosSaleRequest: posSaleRequestSchema,
  StaffLoginRequest: staffLoginRequestSchema,
  StaffOtpVerifyRequest: staffVerifyOtpRequestSchema,
  StaffChangePasswordRequest: staffChangePasswordRequestSchema,
  StaffCreateAccountRequest: staffCreateAccountRequestSchema,
  StaffUpdateAccountRequest: staffUpdateAccountRequestSchema,
  StaffStageUpdateRequest: staffStageUpdateRequestSchema,
}

const responseSchemas = {
  StaffMeResponse: staffMeResponseSchema,
  StaffLoginResponse: staffLoginResponseSchema,
  StaffVerifyOtpResponse: staffVerifyOtpResponseSchema,
  StaffResendOtpResponse: staffResendOtpResponseSchema,
  StaffLogoutResponse: staffLogoutResponseSchema,
  StaffChangePasswordResponse: staffChangePasswordResponseSchema,
  StaffOverview: staffOverviewSchema,
  StaffStageList: staffStageListSchema,
  StaffStageDetail: staffStageDetailSchema,
  StaffStageUpdateResponse: staffStageUpdateResponseSchema,
  StaffAccountsResponse: staffAccountsResponseSchema,
  StaffCreateAccountResponse: staffCreateAccountResponseSchema,
  StaffUpdateAccountResponse: staffUpdateAccountResponseSchema,
  StaffResetOtpResponse: staffResetOtpResponseSchema,
}

function components(schemas: Record<string, z.ZodType>, io: 'input' | 'output') {
  return Object.fromEntries(
    Object.entries(schemas).map(([name, schema]) => [
      name,
      z.toJSONSchema(schema, { target: 'openapi-3.0', io }),
    ]),
  )
}

export const dtoComponents = {
  ...components(requestSchemas, 'input'),
  ...components(responseSchemas, 'output'),
}
