import { Request, Response } from 'express';
import axios from 'axios';
import { z } from 'zod';

const weatherQuerySchema = z.object({
  latitude: z.string().transform(Number),
  longitude: z.string().transform(Number),
  timezone: z.string().optional().default('auto'),
});

export class WeatherController {
  private readonly OPEN_METEO_BASE_URL = 'https://api.open-meteo.com/v1';


  async getForecast(req: Request, res: Response): Promise<void> {
    try {
      const { latitude, longitude, timezone } = weatherQuerySchema.parse(req.query);

      const response = await axios.get(`${this.OPEN_METEO_BASE_URL}/forecast`, {
        params: {
          latitude,
          longitude,
          daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code,wind_speed_10m_max',
          timezone,
          forecast_days: 7,
        },
      });

      res.status(200).json({
        success: true,
        data: response.data,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          message: 'Invalid query parameters',
          errors: error.errors,
        });
        return;
      }

      if (axios.isAxiosError(error)) {
        res.status(error.response?.status || 500).json({
          success: false,
          message: 'Failed to fetch forecast data from Open-Meteo API',
          error: error.message,
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }
}
