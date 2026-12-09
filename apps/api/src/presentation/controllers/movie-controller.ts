import { AppError } from '#lib/errors.js'
import { successResponse } from '#presentation/response.js'
import type { MovieService } from '#application/services/movie-service.js'
import type {
  MovieIdParams,
  MovieListQuery,
  MovieSchedulesQuery,
  ScheduleIdParams,
} from '#presentation/openapi/route-schemas.js'
import type { RouteContext } from '#presentation/openapi/validators.js'

export class MovieController {
  constructor(private readonly movieService: MovieService) {}

  listMovies = async (context: RouteContext<{ query: MovieListQuery }>) => {
    const { date, status } = context.req.valid('query')
    const data = await this.movieService.listMovies({ date, status })
    return context.json(successResponse(data, context.get('requestId')))
  }

  getMovie = async (context: RouteContext<{ param: MovieIdParams }>) => {
    const movie = await this.movieService.getMovie(context.req.valid('param').movieId)
    if (!movie) throw new AppError('NOT_FOUND', 'Movie not found')
    return context.json(successResponse(movie, context.get('requestId')))
  }

  getMovieSchedules = async (
    context: RouteContext<{ param: MovieIdParams; query: MovieSchedulesQuery }>,
  ) => {
    const { movieId } = context.req.valid('param')
    const data = await this.movieService.getMovieSchedules(movieId, context.req.valid('query').date)
    if (!data) throw new AppError('NOT_FOUND', 'Movie not found')
    return context.json(successResponse(data, context.get('requestId')))
  }

  getSchedule = async (context: RouteContext<{ param: ScheduleIdParams }>) => {
    const schedule = await this.movieService.getSchedule(context.req.valid('param').scheduleId)
    if (!schedule) throw new AppError('NOT_FOUND', 'Schedule not found')
    return context.json(successResponse(schedule, context.get('requestId')))
  }
}
